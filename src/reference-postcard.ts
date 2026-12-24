import { guestCode } from "./guest.ts";

// Only the independent reference gallery uses this editor. File input has no
// name. Only a flattened canvas image can enter the existing postcard request.
export function referencePostcard() {
  return `<a href="/">Back to the guestbook</a>
    <h1>Make a postcard</h1>
    <p class="lede">Write a note, add a photo if you like and save a copy. You don’t need a guest code to download it.</p>
    <style>
    #guest-postcard{margin-block:24px;max-width:1050px}
    #guest-postcard fieldset{padding:0;min-width:0;max-width:none;border:none;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:20px 36px}
    #guest-postcard label{font-weight:600}
    #guest-postcard :is(input,textarea){max-width:100%;margin-bottom:6px}
    #guest-postcard .small{margin-top:0}
    #guest-postcard .row{gap:8px 14px}
    #guest-postcard .postcard-consent{display:flex;align-items:flex-start;gap:12px;cursor:pointer;padding:10px 0;font-weight:400}
    #guest-postcard input[type=checkbox]{width:22px;height:22px;flex:none;margin:2px 0;accent-color:var(--accent)}
    #guest-postcard summary{font-weight:600;cursor:pointer;padding:12px 0;min-height:48px}
    #guest-postcard button:disabled{opacity:.65;cursor:default}
    #postcard-preview{grid-column:2;grid-row:1 / 3;min-width:0}
    #postcard-preview figure{margin:0 0 12px}
    #postcard-preview canvas{display:block;width:100%;height:auto;border:1px solid var(--border);border-radius:6px}
    #photo-position{min-height:44px;padding:0;accent-color:var(--accent)}
    #photo-pan .small{display:flex;justify-content:space-between}
    #send-options{border-block:1px solid var(--control);padding-block:6px;align-self:start}
    #send-options[open]{padding-bottom:20px}
    #postcard-status{overflow-wrap:anywhere}
    @media(max-width:820px){#guest-postcard fieldset{grid-template-columns:minmax(0,1fr);gap:10px}#postcard-preview{grid-area:auto}}
    </style>
    <form id="guest-postcard" method="post" action="/api/guest-postcard" autocomplete="off">
      <fieldset aria-label="Make a postcard">
        <div>
          <details id="draft-options" hidden>
            <summary>Keep editing on another device</summary>
            <p class="small">Save a private file with your message, alias and the whole photo, including cropped edges. Anyone with the file can see them. Your guest code and permission stay out.</p>
            <button type="button" id="save-draft" class="secondary">Download draft</button>
            <label>Open a draft on a blank postcard<input id="open-draft" type="file" accept=".json,application/json"></label>
            <p id="draft-status" role="status" class="small"></p>
          </details>
          <label>Your message<textarea id="postcard-message" name="caption" maxlength="160" rows="4" required aria-describedby="message-help message-count"></textarea></label>
          <p class="small" id="message-help">Up to 160 characters. Leave out private contact details.</p>
          <div class="row"><span class="small" id="message-count"></span>
            <button type="button" id="copy-message" class="secondary" hidden>Copy message</button>
            <span id="copy-status" class="small" role="status"></span>
          </div>
          <label>Name or alias (optional)<input name="author" maxlength="60"></label>
          <div id="photo-picker" hidden>
            <label>Add a photo (optional)<input type="file" id="photo-file" accept="image/jpeg,image/png,image/webp" aria-describedby="photo-help"></label>
            <p id="photo-help" class="small">JPEG, PNG or WebP up to 10 MB. The original stays on your device.</p>
            <button id="photo-remove" type="button" class="secondary" hidden>Remove photo</button>
            <p id="photo-status" class="small" role="status"></p>
          </div>
        </div>
        <details id="postcard-preview" open>
          <summary>Preview and download</summary>
          <figure>
            <canvas id="postcard-canvas" width="1200" height="900" aria-label="Postcard preview"></canvas>
            <div id="photo-framing" hidden>
              <label class="postcard-consent"><input id="photo-fill" type="checkbox">Fill the frame and crop the edges</label>
              <label id="photo-pan" hidden><span id="photo-direction">Photo position</span>
                <input id="photo-position" type="range" min="0" max="100" value="50">
                <span class="small" aria-hidden="true"><span id="photo-start"></span><span id="photo-end"></span></span>
              </label>
            </div>
          </figure>
          <button id="save-postcard" type="button" disabled>Download PNG</button>
          <p class="small">Downloading keeps a copy on your device. It sends nothing to the gallery.</p>
        </details>
        <details id="send-options">
          <summary>Send to the owner for review (optional)</summary>
          <p>This sends a real submission to the site owner. They can publish the finished postcard, your message and your name. Check the photo for faces and private details first.</p>
          <label>Guest code<input name="code" maxlength="32" autocapitalize="none" spellcheck="false" required aria-describedby="postcard-code-hint"></label>
          <details id="postcard-code-hint"><summary>Show the public guest code</summary>Enter <strong>${guestCode}</strong> above.</details>
          <label class="postcard-consent"><input name="consent" type="checkbox" required> I wrote the message, have permission to share the photo if included and agree to publication.</label>
          <button type="submit" disabled>Send for approval</button>
        </details>
      </fieldset>
      <noscript>JavaScript is needed to prepare a postcard. Nothing has been sent.</noscript>
      <p id="postcard-status" role="status" aria-live="polite" tabindex="-1"></p>
    </form><script src="/brand/reference-postcard.js" defer></script>`;
}
