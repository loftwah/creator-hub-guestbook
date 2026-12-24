// Generated from checked TypeScript; edit src/browser or src/publisher.mts. MIT.
"use strict";
// MIT. Adapted from app-composer-guestbook 2adc8f7 for this reference gallery only.
(() => {
    const form = document.querySelector("#guest-postcard");
    if (!form)
        return;
    // This page starts as a local editor. Only the explicit second step can send.
    const preview = document.querySelector("#postcard-preview");
    const send = document.querySelector("#send-options");
    const permission = form.querySelector('input[name="consent"]');
    const code = form.querySelector('input[name="code"]');
    const canvas = document.querySelector("#postcard-canvas");
    const status = document.querySelector("#postcard-status");
    const fieldset = form.querySelector("fieldset");
    const button = form.querySelector('button[type="submit"]');
    const context = canvas.getContext("2d");
    if (!context) {
        status.textContent =
            "This browser can’t prepare a postcard. Nothing was sent.";
        return;
    }
    let downloaded = false;
    let busy = false, sent = false;
    const uncertain = new Map();
    const uncertainMessages = () => [...uncertain.values()].join(" Earlier message: ");
    const caption = form.elements.namedItem("caption");
    const count = document.querySelector("#message-count");
    const copy = document.querySelector("#copy-message");
    const copied = document.querySelector("#copy-status");
    if (copy && copied) {
        copy.hidden = false;
        copy.onclick = async () => {
            const message = caption.value;
            if (!message.trim())
                return;
            try {
                await navigator.clipboard.writeText(message);
                if (caption.value === message)
                    copied.textContent = "Message copied.";
            }
            catch {
                if (caption.value !== message)
                    return;
                caption.focus();
                caption.select();
                copied.textContent = "Use Copy to keep the selected message.";
            }
        };
        caption.addEventListener("input", () => {
            copied.textContent = "";
        });
    }
    const authorField = form.elements.namedItem("author");
    const picker = document.querySelector("#photo-picker");
    const file = document.querySelector("#photo-file");
    const remove = document.querySelector("#photo-remove");
    const photoStatus = document.querySelector("#photo-status");
    const framing = document.querySelector("#photo-framing");
    const fill = document.querySelector("#photo-fill");
    const position = document.querySelector("#photo-position");
    const pan = document.querySelector("#photo-pan");
    let photo;
    let preparing = false;
    if (context &&
        picker &&
        file &&
        remove &&
        photoStatus &&
        typeof createImageBitmap === "function") {
        picker.hidden = false;
        const clearConsent = () => {
            permission.checked = downloaded = false;
        };
        if (fill && pan && position) {
            fill.oninput = () => {
                pan.hidden = !fill.checked;
                clearConsent();
            };
            position.oninput = clearConsent;
        }
        const reset = (clearFile = true) => {
            photo?.close();
            photo = undefined;
            if (clearFile)
                file.value = "";
            remove.hidden = true;
            photoStatus.textContent = "";
            if (framing)
                framing.hidden = true;
            if (fill)
                fill.checked = false;
            if (pan)
                pan.hidden = true;
            if (position)
                position.value = "50";
            clearConsent();
            form.dispatchEvent(new Event("input"));
        };
        remove.onclick = () => {
            reset();
            file.focus();
        };
        const showPhoto = () => {
            if (!photo)
                return;
            if (framing) {
                const wide = photo.width * 535 > photo.height * 490;
                framing.hidden = photo.width * 535 === photo.height * 490;
                framing.querySelector("#photo-direction").textContent = wide
                    ? "Horizontal position"
                    : "Vertical position";
                framing.querySelector("#photo-start").textContent = wide
                    ? "Left"
                    : "Top";
                framing.querySelector("#photo-end").textContent = wide
                    ? "Right"
                    : "Bottom";
            }
            remove.hidden = false;
            if (preview)
                preview.open = true;
            photoStatus.textContent =
                "Photo added. Check the preview before sending.";
        };
        const drafts = document.querySelector("#draft-options");
        const loadDraft = document.querySelector("#open-draft");
        const keep = document.querySelector("#save-draft");
        const notice = document.querySelector("#draft-status");
        if (drafts &&
            loadDraft &&
            keep &&
            notice &&
            remove &&
            fill &&
            position &&
            pan &&
            photoStatus &&
            framing) {
            drafts.hidden = false;
            keep.onclick = () => {
                if (busy || preparing || sent)
                    return;
                try {
                    let image = null;
                    if (photo) {
                        const c = document.createElement("canvas");
                        const scale = Math.min(1, 1600 / Math.max(photo.width, photo.height));
                        c.width = Math.max(1, Math.round(photo.width * scale));
                        c.height = Math.max(1, Math.round(photo.height * scale));
                        c.getContext("2d").drawImage(photo, 0, 0, c.width, c.height);
                        image = c.toDataURL("image/png");
                        if (!image.startsWith("data:image/png;base64,"))
                            throw Error();
                    }
                    const a = document.createElement("a");
                    a.href = URL.createObjectURL(new Blob([
                        JSON.stringify({
                            format: "mara.postcard",
                            version: 1,
                            message: caption.value,
                            alias: authorField.value,
                            photo: image,
                            fill: fill.checked,
                            position: position.valueAsNumber,
                        }),
                    ], { type: "application/json" }));
                    a.download = "mara-postcard.json";
                    a.click();
                    setTimeout(() => URL.revokeObjectURL(a.href), 60000);
                    notice.textContent =
                        "Check your downloads before closing this page. Nothing was sent.";
                }
                catch {
                    notice.textContent =
                        "Couldn’t prepare the draft. Keep this page open.";
                }
            };
            loadDraft.onchange = async () => {
                const input = loadDraft.files?.[0];
                loadDraft.value = "";
                if (!input || busy || preparing || sent)
                    return;
                if (caption.value ||
                    authorField.value ||
                    photo ||
                    permission.checked ||
                    code.value ||
                    uncertain.size) {
                    notice.textContent =
                        "Your work is still here. Open a blank postcard in another tab to load a draft.";
                    return;
                }
                fieldset.disabled = preparing = true;
                notice.textContent = "";
                let bitmap;
                try {
                    if (input.size > 16000000)
                        throw Error();
                    const d = JSON.parse(await input.text());
                    if (d.format !== "mara.postcard" ||
                        d.version !== 1 ||
                        typeof d.message !== "string" ||
                        d.message.length > 160 ||
                        typeof d.alias !== "string" ||
                        d.alias.length > 60 ||
                        /[\r\n]/.test(d.alias) ||
                        typeof d.fill !== "boolean" ||
                        !Number.isInteger(d.position) ||
                        d.position < 0 ||
                        d.position > 100)
                        throw Error();
                    if (d.photo !== null) {
                        const prefix = "data:image/png;base64,";
                        if (typeof d.photo !== "string" || !d.photo.startsWith(prefix))
                            throw Error();
                        const bytes = Uint8Array.from(atob(d.photo.slice(prefix.length)), (c) => c.charCodeAt(0));
                        const header = new DataView(bytes.buffer);
                        if (header.getUint32(0) !== 0x89504e47 ||
                            header.getUint32(4) !== 0x0d0a1a0a ||
                            header.getUint32(12) !== 0x49484452 ||
                            header.getUint32(16) > 1600 ||
                            header.getUint32(20) > 1600)
                            throw Error();
                        bitmap = await createImageBitmap(new Blob([bytes], { type: "image/png" }));
                    }
                    if (caption.value ||
                        authorField.value ||
                        photo ||
                        permission.checked ||
                        code.value)
                        throw Error();
                    if (bitmap) {
                        photo = bitmap;
                        bitmap = undefined;
                        showPhoto();
                        fill.checked = d.fill;
                        position.value = String(d.position);
                        pan.hidden = !d.fill;
                    }
                    caption.value = d.message;
                    authorField.value = d.alias;
                    send.open = false;
                    permission.checked = downloaded = false;
                    code.value = "";
                    preview.open = true;
                    notice.textContent =
                        "Draft opened. Check the preview and keep editing.";
                }
                catch {
                    bitmap?.close();
                    notice.textContent =
                        "Couldn’t open that file. Choose a postcard draft from this page.";
                }
                finally {
                    fieldset.disabled = preparing = false;
                    form.dispatchEvent(new Event("input"));
                }
            };
        }
        file.onchange = async () => {
            const picked = file.files?.[0];
            reset(false);
            if (!picked)
                return;
            preparing = true;
            file.disabled = button.disabled = true;
            if (save)
                save.disabled = true;
            photoStatus.textContent = "Preparing your photo…";
            try {
                if (!["image/jpeg", "image/png", "image/webp"].includes(picked.type) ||
                    picked.size > 10000000)
                    throw Error();
                photo = await createImageBitmap(picked);
                if (!photo.width || !photo.height)
                    throw Error();
                showPhoto();
            }
            catch {
                reset();
                photoStatus.textContent =
                    "Photo not added. Choose a JPEG, PNG or WebP up to 10 MB.";
            }
            finally {
                preparing = file.disabled = false;
                form.dispatchEvent(new Event("input"));
            }
        };
    }
    const save = document.querySelector("#save-postcard");
    const contentKey = () => JSON.stringify([
        caption.value.trim().replace(/\s+/gu, " "),
        authorField.value.trim(),
    ]);
    const identifier = (value) => typeof value === "string" && /^[a-z0-9-]{6,64}$/.test(value);
    function unknown(content, message, reference) {
        const notice = message +
            " " +
            (reference
                ? `Reference: ${reference}. `
                : "No receipt reference was returned. ") +
            "Keep this page and ask the owner to check whether it arrived before resending. Your message is retained here.";
        uncertain.set(content, notice);
        status.textContent = uncertainMessages();
        button.textContent = "Check with owner before resending";
        sent = false;
    }
    const segmenter = typeof Intl.Segmenter === "function"
        ? new Intl.Segmenter(undefined, { granularity: "grapheme" })
        : undefined;
    function draw() {
        if (count)
            count.textContent = `${caption.value.length} / ${caption.maxLength}`;
        if (copy)
            copy.disabled = !caption.value.trim();
        if (!context)
            return;
        if (save)
            save.disabled = preparing || !caption.value.trim();
        const message = caption.value.trim().replace(/\s+/gu, " ") ||
            "A little piece of your day…";
        const author = authorField.value.trim();
        context.fillStyle = "#faf8f3";
        context.fillRect(0, 0, 1200, 900);
        context.strokeStyle = "#758174";
        context.lineWidth = 2;
        context.strokeRect(48, 48, 1104, 804);
        context.fillStyle = "#a63d08";
        context.font = "600 28px system-ui";
        context.fillText("POSTCARDS FOR MARA", 92, 128);
        context.fillStyle = "#1934b6";
        context.fillRect(981, 78, 135, 116);
        context.fillStyle = "#faf8f3";
        context.font = "600 24px system-ui";
        context.fillText("DEMO", 1008, 144);
        context.fillStyle = "#a63d08";
        for (let i = 0; i < 3; i++)
            context.fillRect(847, 130 + i * 20, 146, 3);
        context.fillStyle = "#20241e";
        context.font = "40px system-ui";
        if (photo) {
            const crop = fill?.checked && position;
            const ratio = (crop ? Math.max : Math.min)(490 / photo.width, 535 / photo.height);
            const w = crop ? 490 : photo.width * ratio, h = crop ? 535 : photo.height * ratio;
            const sourceWidth = Math.min(photo.width, w / ratio);
            const sourceHeight = Math.min(photo.height, h / ratio);
            const offset = crop ? crop.valueAsNumber / 100 : 0;
            context.fillStyle = "#fff";
            context.fillRect(848 - w / 2 - 12, 480.5 - h / 2 - 12, w + 24, h + 24);
            context.drawImage(photo, (photo.width - sourceWidth) * offset, (photo.height - sourceHeight) * offset, sourceWidth, sourceHeight, 848 - w / 2, 480.5 - h / 2, w, h);
            context.fillStyle = "#20241e";
            context.font = "32px system-ui";
        }
        const maxWidth = photo ? 470 : 1016;
        const lines = [];
        let line = "";
        for (const word of message.split(" ")) {
            const combined = line ? line + " " + word : word;
            if (context.measureText(combined).width <= maxWidth) {
                line = combined;
                continue;
            }
            if (line)
                lines.push(line);
            if (context.measureText(word).width <= maxWidth) {
                line = word;
                continue;
            }
            // Only a token wider than the whole card needs to break inside a word.
            const characters = segmenter
                ? Array.from(segmenter.segment(word), ({ segment }) => segment)
                : Array.from(word);
            line = "";
            for (const character of characters) {
                if (line && context.measureText(line + character).width > maxWidth) {
                    lines.push(line);
                    line = "";
                }
                line += character;
            }
        }
        lines.push(line);
        const leading = Math.min(62, 470 / Math.max(1, lines.length - 1));
        if (photo && leading < 38)
            context.font = Math.floor(leading * 0.83) + "px system-ui";
        lines.forEach((text, index) => {
            context.fillText(text, 92, 250 + index * leading, maxWidth);
        });
        context.font = "28px system-ui";
        // The full alias remains accessible in the page and caption metadata, even if unusually wide in the preview.
        context.fillText(author ? "From " + author : "From a passing visitor", 92, 790, 1016);
    }
    // Keep the original preview and download. Only shrink the copy used by
    // code-protected submissions when the browser encodes a large PNG.
    function uploadImage() {
        try {
            for (const width of [
                1200,
                960,
                720,
                600,
                480,
                360,
                ...(photo ? [300, 240, 196] : []),
            ]) {
                let image = canvas;
                if (width < 1200) {
                    image = document.createElement("canvas");
                    image.width = width;
                    image.height = (width * 3) / 4;
                    const brush = image.getContext("2d");
                    if (!brush)
                        break;
                    brush.imageSmoothingQuality = "high";
                    brush.drawImage(canvas, 0, 0, width, image.height);
                }
                const encoded = image.toDataURL("image/png");
                const prefix = "data:image/png;base64,";
                if (!encoded.startsWith(prefix))
                    break;
                const data = encoded.slice(prefix.length);
                const padding = data.endsWith("==") ? 2 : data.endsWith("=") ? 1 : 0;
                if (data && (data.length * 3) / 4 - padding <= 100000)
                    return data;
            }
        }
        catch {
            // No request has started. A retry is safe.
        }
        return null;
    }
    save?.addEventListener("click", () => {
        if (preparing || !caption.value.trim())
            return;
        draw();
        const link = document.createElement("a");
        try {
            link.href = canvas.toDataURL("image/png");
            if (!link.href.startsWith("data:image/png;base64,"))
                throw Error();
        }
        catch {
            if (copied)
                copied.textContent =
                    "The image could not be saved. You can still copy the message.";
            return;
        }
        link.download = "postcard.png";
        link.click();
        downloaded = true;
    });
    function syncSend() {
        if (!send.open && !busy && !sent) {
            permission.checked = false;
            code.value = "";
        }
        button.disabled =
            busy ||
                sent ||
                preparing ||
                !send.open ||
                !permission.checked ||
                !caption.value.trim() ||
                !code.value.trim() ||
                uncertain.has(contentKey());
    }
    send.addEventListener("toggle", syncSend);
    // Typing a guest code or alias must never submit the completed card.
    form.addEventListener("keydown", (event) => {
        if (event.key === "Enter" &&
            !event.isComposing &&
            (event.target === authorField || event.target === code))
            event.preventDefault();
    });
    form.addEventListener("input", (event) => {
        if (event.target === caption || event.target === authorField)
            permission.checked = downloaded = false;
        draw();
        syncSend();
    });
    window.addEventListener("beforeunload", (event) => {
        if (busy ||
            uncertain.size > 0 ||
            (!sent &&
                !downloaded &&
                (caption.value.trim().replace(/\s+/gu, " ") ||
                    authorField.value.trim()))) {
            event.preventDefault();
            event.returnValue = "";
        }
    });
    form.addEventListener("submit", async (event) => {
        event.preventDefault();
        if (preparing ||
            busy ||
            sent ||
            !send.open ||
            event.submitter !== button ||
            !permission.checked ||
            !code.value.trim() ||
            !caption.value.trim())
            return;
        const content = contentKey();
        if (uncertain.has(content)) {
            status.textContent = uncertainMessages();
            button.disabled = true;
            return;
        }
        const values = new FormData(form);
        draw();
        const png = uploadImage();
        if (!png) {
            status.textContent =
                "Nothing was sent. We couldn’t prepare the image. Copy your message before trying another browser.";
            status.focus();
            return;
        }
        const payload = {
            caption: values.get("caption"),
            author: values.get("author"),
            consent: values.has("consent"),
            code: values.get("code"),
            png,
        };
        busy = true;
        fieldset.disabled = true;
        button.textContent = "Sending message…";
        status.textContent = "Sending privately for owner review…";
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 20000);
        try {
            const response = await fetch(form.action, {
                signal: controller.signal,
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            });
            const result = await response.json();
            if (!result || typeof result !== "object" || Array.isArray(result))
                throw Error("The server returned an invalid postcard response.");
            const reply = result;
            const sameResource = reply.resource === undefined;
            const message = typeof reply.message === "string" && reply.message.length <= 1000
                ? reply.message
                : "The response did not confirm whether your message arrived. It may already be waiting for review.";
            if (reply.outcome === "unknown") {
                unknown(content, message, sameResource && identifier(reply.id) ? reply.id : undefined);
                status.focus();
                return;
            }
            if (!response.ok &&
                response.status >= 400 &&
                response.status < 500 &&
                typeof reply.error === "string") {
                status.textContent = reply.error;
                status.focus();
                button.textContent = "Send for approval";
                return;
            }
            if (!response.ok ||
                reply.outcome !== undefined ||
                reply.status !== "pending" ||
                !identifier(reply.id) ||
                !sameResource)
                throw Error("The server did not return a confirmed pending postcard receipt.");
            sent = true;
            status.textContent =
                typeof reply.message === "string"
                    ? reply.message
                    : "Your message is waiting for owner review.";
            if (uncertain.size > 0)
                status.textContent += " Earlier message: " + uncertainMessages();
            button.textContent = "Message sent";
            // Keep the local copy available, but do not silently prepare a second send.
            caption.readOnly = authorField.readOnly = true;
            if (file)
                file.disabled = true;
            if (remove)
                remove.hidden = true;
            if (framing)
                framing.hidden = true;
            code.value = "";
            code.disabled = permission.disabled = true;
            status.focus();
        }
        catch (error) {
            unknown(content, error instanceof Error && error.name === "AbortError"
                ? "The connection timed out. Your message may already be waiting for review."
                : "The response did not confirm whether your message arrived. It may already be waiting for review.");
            status.focus();
        }
        finally {
            clearTimeout(timeout);
            busy = false;
            fieldset.disabled = false;
            syncSend();
        }
    });
    form.addEventListener("input", () => {
        if (!busy && !sent) {
            const blocked = uncertain.has(contentKey());
            button.textContent = blocked
                ? "Check with owner before resending"
                : "Send for approval";
            if (uncertain.size > 0)
                status.textContent = uncertainMessages();
        }
    });
    draw();
    syncSend();
})();
