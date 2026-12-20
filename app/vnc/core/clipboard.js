/*
 * noVNC: HTML5 VNC client
 * Copyright (c) 2025 The noVNC authors
 * Licensed under MPL 2.0 or any later version (see LICENSE.txt)
 */

import * as Log from './util/logging.js';
import { browserAsyncClipboardSupport } from './util/browser.js';

function bitmapBlobFromDib(dib) {
    if (!dib || dib.length < 40) {
        throw new Error('Invalid DIB clipboard data');
    }
    const src = dib instanceof Uint8Array ? dib : new Uint8Array(dib);
    const view = new DataView(src.buffer, src.byteOffset, src.byteLength);
    const headerSize = view.getUint32(0, true);
    const bpp = view.getUint16(14, true);
    const compression = view.getUint32(16, true);
    const clrUsed = view.getUint32(32, true);

    let extra = headerSize;
    if (bpp <= 8) {
        extra += (clrUsed || (1 << bpp)) * 4;
    }
    if (compression === 3 && headerSize === 40) {
        // BITMAPINFOHEADER stores the three colour masks after the header.
        extra += 12;
    }
    if (extra > src.length) extra = src.length;

    const out = new Uint8Array(14 + src.length);
    const dv = new DataView(out.buffer);
    out[0] = 0x42; // BM
    out[1] = 0x4D;
    dv.setUint32(2, out.length, true);
    dv.setUint32(10, 14 + extra, true);
    out.set(src, 14);
    return new Blob([out], { type: 'image/bmp' });
}

async function dibToPngBlob(dib) {
    const bmp = bitmapBlobFromDib(dib);
    const bitmap = await createImageBitmap(bmp);
    const canvas = document.createElement('canvas');
    canvas.width = bitmap.width;
    canvas.height = bitmap.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
        bitmap.close?.();
        throw new Error('Cannot create canvas context');
    }
    ctx.drawImage(bitmap, 0, 0);
    bitmap.close?.();
    return await new Promise((resolve, reject) => {
        canvas.toBlob((blob) => {
            if (blob) resolve(blob);
            else reject(new Error('Could not encode PNG clipboard image'));
        }, 'image/png');
    });
}

async function imageBlobToDib(blob) {
    const bitmap = await createImageBitmap(blob);
    const width = bitmap.width;
    const height = bitmap.height;
    if (!width || !height) {
        bitmap.close?.();
        throw new Error('Empty clipboard image');
    }
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
        bitmap.close?.();
        throw new Error('Cannot create canvas context');
    }
    ctx.drawImage(bitmap, 0, 0);
    bitmap.close?.();
    const rgba = ctx.getImageData(0, 0, width, height).data;

    // Build a BITMAPV5HEADER + 32-bit BGRA bottom-up bitmap (CF_DIBV5).
    const headerSize = 124;
    const rowSize = width * 4;
    const dib = new Uint8Array(headerSize + rowSize * height);
    const dv = new DataView(dib.buffer);
    dv.setUint32(0, headerSize, true);
    dv.setInt32(4, width, true);
    dv.setInt32(8, height, true);
    dv.setUint16(12, 1, true);
    dv.setUint16(14, 32, true);
    dv.setUint32(16, 3, true); // BI_BITFIELDS
    dv.setUint32(20, rowSize * height, true);
    dv.setInt32(24, 2835, true);
    dv.setInt32(28, 2835, true);
    dv.setUint32(40, 0x00FF0000, true); // red mask
    dv.setUint32(44, 0x0000FF00, true); // green mask
    dv.setUint32(48, 0x000000FF, true); // blue mask
    dv.setUint32(52, 0xFF000000, true); // alpha mask
    dv.setUint32(56, 0x57696E20, true); // LCS_WINDOWS_COLOR_SPACE

    let offset = headerSize;
    for (let y = height - 1; y >= 0; y--) {
        let row = y * width * 4;
        for (let x = 0; x < width; x++) {
            const p = row + x * 4;
            dib[offset++] = rgba[p + 2];
            dib[offset++] = rgba[p + 1];
            dib[offset++] = rgba[p];
            dib[offset++] = rgba[p + 3];
        }
    }
    return dib;
}

export default class AsyncClipboard {
    constructor(target) {
        this._target = target || null;

        this._isAvailable = null;
        this._grabbed = false;
        this._lastText = null;
        this._reading = false;
        this._syncToken = 0;
        this._pendingLocalWrite = null;
        this._pendingLocalImage = null;
        this._retryArmed = false;

        this._eventHandlers = {
            'focus': this._handleFocus.bind(this),
            'visibilitychange': this._handleVisibilityChange.bind(this),
            'paste': this._handlePaste.bind(this),
            'retryWrite': this._retryPendingWrite.bind(this),
        };

        // ===== EVENT HANDLERS =====

        this.onpaste = () => {};
        this.onpasteimage = () => {};
    }

    // ===== PRIVATE METHODS =====

    async _ensureAvailable() {
        if (this._isAvailable !== null) return this._isAvailable;
        try {
            const status = await browserAsyncClipboardSupport();
            this._isAvailable = (status === 'available');
        } catch {
            this._isAvailable = false;
        }
        return this._isAvailable;
    }

    _handleVisibilityChange() {
        if (document.visibilityState === 'hidden') return;
        this._handleFocus();
    }

    async _handleFocus() {
        if (!this._grabbed) return;
        if (!(await this._ensureAvailable())) return;
        if (!this._grabbed || this._reading) return;

        this._reading = true;
        const token = ++this._syncToken;
        try {
            // Prefer an image when the clipboard contains one; readText()
            // would reject or return an unrelated text representation.
            if (navigator.clipboard && typeof navigator.clipboard.read === 'function') {
                try {
                    const items = await navigator.clipboard.read();
                    for (const item of items || []) {
                        const imageType = item.types.find((type) => type.startsWith('image/'));
                        if (!imageType) continue;
                        const blob = await item.getType(imageType);
                        const dib = await imageBlobToDib(blob);
                        if (token !== this._syncToken) return;
                        this._lastText = null;
                        this.onpasteimage(dib);
                        return;
                    }
                } catch (error) {
                    // Permission or format issues: fall through to text.
                    Log.Debug("Clipboard image read skipped: ", error);
                }
            }

            const text = await navigator.clipboard.readText();
            // A newer paste event or clipboard write superseded this read.
            if (token !== this._syncToken) return;
            if (!text || text === this._lastText) return;
            this._lastText = text;
            this.onpaste(text);
        } catch (error) {
            Log.Error("Clipboard read failed: ", error);
        } finally {
            this._reading = false;
        }
    }

    async _handlePaste(event) {
        if (!this._grabbed) return;

        // Leave normal editing controls alone; they already have their
        // own clipboard handling.
        const target = event.target;
        if (target && (target.isContentEditable ||
                       target.tagName === 'INPUT' ||
                       target.tagName === 'TEXTAREA')) {
            return;
        }

        const items = event.clipboardData?.items;
        let imageFile = null;
        if (items) {
            for (const item of items) {
                if (item.kind === 'file' && item.type.startsWith('image/')) {
                    imageFile = item.getAsFile();
                    if (imageFile) break;
                }
            }
        }
        if (imageFile) {
            this._syncToken++;
            this._lastText = null;
            try {
                const dib = await imageBlobToDib(imageFile);
                this.onpasteimage(dib);
            } catch (error) {
                Log.Error("Clipboard image paste failed: ", error);
                this._handleFocus();
            }
            return;
        }

        const text = event.clipboardData?.getData('text/plain');
        if (text) {
            // A paste event holds the most up-to-date clipboard contents.
            // Invalidate any in-flight focus read that may still return an
            // older clipboard item (e.g. from Raycast/Tinycast switching).
            this._syncToken++;
            this._lastText = text;
            this.onpaste(text);
        } else {
            // Fall back to the async clipboard when the event does not
            // expose any data (e.g. missing clipboardData support).
            this._handleFocus();
        }
    }

    _writeWithExecCommand(text) {
        if (typeof document === 'undefined' || !document.body ||
            typeof document.execCommand !== 'function') {
            return false;
        }

        const previousFocus = document.activeElement;
        const textarea = document.createElement('textarea');
        textarea.value = text;
        textarea.setAttribute('readonly', '');
        textarea.style.position = 'fixed';
        textarea.style.top = '-1000px';
        textarea.style.left = '-1000px';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();

        let ok;
        try {
            ok = document.execCommand('copy');
        } catch (error) {
            ok = false;
        }

        textarea.remove();

        if (previousFocus && previousFocus !== document.body &&
            typeof previousFocus.focus === 'function') {
            try {
                previousFocus.focus({ preventScroll: true });
            } catch {
                // Ignore focus restore failures
            }
        }

        return ok;
    }

    _writeImageWithExecCommand(blob) {
        if (typeof document === 'undefined' || !document.body ||
            typeof document.execCommand !== 'function') {
            return false;
        }
        const previousFocus = document.activeElement;
        const url = URL.createObjectURL(blob);
        const holder = document.createElement('div');
        holder.contentEditable = 'true';
        holder.style.position = 'fixed';
        holder.style.top = '-1000px';
        holder.style.left = '-1000px';
        holder.style.opacity = '0';
        const img = document.createElement('img');
        img.src = url;
        holder.appendChild(img);
        document.body.appendChild(holder);
        const range = document.createRange();
        range.selectNode(img);
        const selection = window.getSelection();
        selection?.removeAllRanges();
        selection?.addRange(range);
        let ok = false;
        try {
            ok = document.execCommand('copy');
        } catch {
            ok = false;
        }
        holder.remove();
        selection?.removeAllRanges();
        URL.revokeObjectURL(url);
        if (previousFocus && previousFocus !== document.body &&
            typeof previousFocus.focus === 'function') {
            try { previousFocus.focus({ preventScroll: true }) } catch { /* ignore */ }
        }
        return ok;
    }

    async _writeImageBlob(blob) {
        if (typeof navigator !== 'undefined' && navigator.clipboard &&
            typeof navigator.clipboard.write === 'function' &&
            typeof ClipboardItem !== 'undefined') {
            try {
                await navigator.clipboard.write([
                    new ClipboardItem({ 'image/png': blob }),
                ]);
                return true;
            } catch (error) {
                Log.Debug("Async image clipboard write failed: ", error);
            }
        }
        return this._writeImageWithExecCommand(blob);
    }

    _armRetry() {
        if (this._retryArmed || typeof document === 'undefined') return;
        this._retryArmed = true;
        document.addEventListener('pointerdown', this._eventHandlers.retryWrite, true);
        document.addEventListener('keydown', this._eventHandlers.retryWrite, true);
        document.addEventListener('touchstart', this._eventHandlers.retryWrite, true);
    }

    _queueLocalWrite(text) {
        this._pendingLocalWrite = text;
        this._armRetry();
    }

    _queueLocalImage(blob) {
        this._pendingLocalImage = blob;
        this._armRetry();
    }

    _disarmRetry() {
        if (!this._retryArmed) return;
        this._retryArmed = false;
        document.removeEventListener('pointerdown', this._eventHandlers.retryWrite, true);
        document.removeEventListener('keydown', this._eventHandlers.retryWrite, true);
        document.removeEventListener('touchstart', this._eventHandlers.retryWrite, true);
    }

    _retryPendingWrite() {
        if (this._pendingLocalWrite !== null) {
            if (this._writeWithExecCommand(this._pendingLocalWrite)) {
                this._pendingLocalWrite = null;
                if (this._pendingLocalImage === null) this._disarmRetry();
            }
        }
        if (this._pendingLocalImage !== null) {
            const blob = this._pendingLocalImage;
            this._writeImageBlob(blob).then((ok) => {
                if (ok && this._pendingLocalImage === blob) {
                    this._pendingLocalImage = null;
                    if (this._pendingLocalWrite === null) this._disarmRetry();
                }
            });
        }
    }

    _fallbackWrite(text) {
        if (this._writeWithExecCommand(text)) {
            this._pendingLocalWrite = null;
            if (this._pendingLocalImage === null) this._disarmRetry();
            return true;
        }
        // Browsers may require a user gesture before allowing clipboard
        // writes. Retry automatically on the next interaction.
        this._queueLocalWrite(text);
        return false;
    }

    // ===== PUBLIC METHODS =====

    writeClipboard(text) {
        // Remote clipboard updates win over any in-flight local read.
        this._syncToken++;
        this._lastText = text;

        if (typeof navigator !== 'undefined' && navigator.clipboard &&
            typeof navigator.clipboard.writeText === 'function') {
            navigator.clipboard.writeText(text)
                .catch((error) => {
                    Log.Error("Clipboard write failed: ", error);
                    this._fallbackWrite(text);
                });
            return true;
        }

        return this._fallbackWrite(text);
    }

    async writeClipboardImage(dib) {
        // Remote clipboard updates win over any in-flight local read.
        this._syncToken++;
        this._lastText = null;
        try {
            const blob = await dibToPngBlob(dib);
            if (await this._writeImageBlob(blob)) return true;
            this._queueLocalImage(blob);
            return false;
        } catch (error) {
            Log.Error("Clipboard image write failed: ", error);
            return false;
        }
    }

    grab() {
        if (!this._target || this._grabbed) return;
        this._grabbed = true;

        // Paste events work in all browsers and do not require the async
        // clipboard API or a secure context.
        document.addEventListener('paste', this._eventHandlers.paste, true);

        this._ensureAvailable()
            .then((isAvailable) => {
                if (isAvailable && this._grabbed) {
                    this._target.addEventListener('focus', this._eventHandlers.focus);
                    // Reading on window focus/visibility changes picks up
                    // copies made in other applications even when the
                    // canvas itself keeps focus.
                    window.addEventListener('focus', this._eventHandlers.focus);
                    document.addEventListener('visibilitychange',
                                              this._eventHandlers.visibilitychange);
                }
            });
    }

    ungrab() {
        if (!this._target) return;
        this._grabbed = false;
        this._syncToken++;
        this._pendingLocalWrite = null;
        this._pendingLocalImage = null;
        this._disarmRetry();
        document.removeEventListener('paste', this._eventHandlers.paste, true);
        this._target.removeEventListener('focus', this._eventHandlers.focus);
        window.removeEventListener('focus', this._eventHandlers.focus);
        document.removeEventListener('visibilitychange',
                                     this._eventHandlers.visibilitychange);
    }
}
