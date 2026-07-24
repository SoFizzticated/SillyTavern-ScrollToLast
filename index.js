/**
 * ScrollToLast — a lightweight SillyTavern extension.
 *
 * Scrolls the chat view to the last user or AI message (aligned to its start,
 * middle, or end) either automatically when a chat loads, or on demand from a
 * button in the wand (extensions) menu.
 *
 * It relies only on the public `SillyTavern.getContext()` API plus the globally
 * available jQuery, so there is no build step and no fragile relative imports.
 */

const MODULE_NAME = 'scrollToLast';
const WAND_BUTTON_ID = 'scrollToLast_wandButton';
const SETTINGS_ROOT_ID = 'scrollToLast_settings';

/**
 * @typedef {object} ScrollToLastSettings
 * @property {boolean} autoOnLoad Scroll automatically when a chat loads.
 * @property {'ai'|'user'|'any'} target Which message to scroll to.
 * @property {'start'|'middle'|'end'} position Which part of the message to align.
 * @property {'instant'|'smooth'} behavior Scroll motion.
 */

/** @type {ScrollToLastSettings} */
const defaultSettings = {
    autoOnLoad: true,
    target: 'ai',
    position: 'end',
    behavior: 'instant',
};

/**
 * Reads this extension's settings, seeding any missing keys with defaults so
 * that upgrades which add new options keep working.
 * @returns {ScrollToLastSettings}
 */
function getSettings() {
    const { extensionSettings } = SillyTavern.getContext();
    if (!extensionSettings[MODULE_NAME] || typeof extensionSettings[MODULE_NAME] !== 'object') {
        extensionSettings[MODULE_NAME] = {};
    }
    const settings = extensionSettings[MODULE_NAME];
    for (const [key, value] of Object.entries(defaultSettings)) {
        if (settings[key] === undefined) {
            settings[key] = value;
        }
    }
    return settings;
}

/**
 * Finds the chat-array index of the message we should scroll to, based on the
 * configured target. Returns -1 when no matching message exists.
 * @returns {number}
 */
function getTargetMessageIndex() {
    const { chat } = SillyTavern.getContext();
    if (!Array.isArray(chat) || chat.length === 0) {
        return -1;
    }

    const { target } = getSettings();

    if (target === 'any') {
        return chat.length - 1;
    }

    for (let i = chat.length - 1; i >= 0; i--) {
        const message = chat[i];
        if (!message) {
            continue;
        }
        if (target === 'user' && message.is_user) {
            return i;
        }
        if (target === 'ai' && !message.is_user && !message.is_system) {
            return i;
        }
    }

    return -1;
}

/**
 * Scrolls the chat so the configured part of the target message is in view.
 * No-ops safely when there is no target or it isn't currently rendered.
 */
function scrollToTargetMessage() {
    const index = getTargetMessageIndex();
    if (index < 0) {
        return;
    }

    const element = document.querySelector(`#chat .mes[mesid="${index}"]`);
    if (!element) {
        // The message exists in the chat array but isn't in the DOM (e.g. it's
        // above the truncation window). Nothing to scroll to — bail quietly.
        return;
    }

    const { position, behavior } = getSettings();
    const block = position === 'middle' ? 'center' : position; // 'start' | 'center' | 'end'
    element.scrollIntoView({ behavior, block });
}

/**
 * Handles CHAT_CHANGED: positions the view once auto-scroll is enabled.
 * Runs after ST's own load-time bottom-scroll (via a double rAF) and once more
 * after a short delay so late-loading media can't leave us mis-positioned.
 */
function onChatChanged() {
    if (!getSettings().autoOnLoad) {
        return;
    }
    requestAnimationFrame(() => requestAnimationFrame(scrollToTargetMessage));
    setTimeout(scrollToTargetMessage, 300);
}

/**
 * Injects the "Scroll to last message" button into the wand (extensions) menu.
 * Idempotent — safe to call more than once.
 */
function addWandButton() {
    const menu = document.getElementById('extensionsMenu');
    if (!menu || document.getElementById(WAND_BUTTON_ID)) {
        return;
    }

    const button = document.createElement('div');
    button.id = WAND_BUTTON_ID;
    button.className = 'list-group-item flex-container flexGap5 interactable';
    button.tabIndex = 0;
    button.title = 'Scroll to the last message';
    button.innerHTML = '<div class="fa-solid fa-angles-down extensionsMenuExtensionButton"></div><span>Scroll to last message</span>';

    button.addEventListener('click', () => {
        // Close the wand dropdown so it doesn't hang over the chat.
        menu.style.display = 'none';
        // A manual trigger always scrolls, regardless of the auto-on-load setting.
        scrollToTargetMessage();
    });

    menu.appendChild(button);
}

/**
 * Injects the settings drawer into the extensions settings panel and wires up
 * its controls. Idempotent. The drawer open/close is handled by SillyTavern's
 * global `.inline-drawer-toggle` handler, so we only wire the inputs.
 */
function addSettingsPanel() {
    const container = document.getElementById('extensions_settings2');
    if (!container || document.getElementById(SETTINGS_ROOT_ID)) {
        return;
    }

    const settings = getSettings();

    const html = `
    <div id="${SETTINGS_ROOT_ID}">
        <div class="inline-drawer">
            <div class="inline-drawer-toggle inline-drawer-header">
                <b>Scroll To Last</b>
                <div class="inline-drawer-icon fa-solid fa-circle-chevron-down down"></div>
            </div>
            <div class="inline-drawer-content">
                <label class="checkbox_label" for="scrollToLast_autoOnLoad">
                    <input type="checkbox" id="scrollToLast_autoOnLoad">
                    <span>Scroll automatically when a chat loads</span>
                </label>
                <label for="scrollToLast_target">Target message</label>
                <select id="scrollToLast_target" class="text_pole">
                    <option value="ai">Last AI message</option>
                    <option value="user">Last user message</option>
                    <option value="any">Whichever is last</option>
                </select>
                <label for="scrollToLast_position">Scroll to</label>
                <select id="scrollToLast_position" class="text_pole">
                    <option value="start">Start of the message</option>
                    <option value="middle">Middle of the message</option>
                    <option value="end">End of the message</option>
                </select>
                <label for="scrollToLast_behavior">Motion</label>
                <select id="scrollToLast_behavior" class="text_pole">
                    <option value="instant">Instant</option>
                    <option value="smooth">Smooth</option>
                </select>
            </div>
        </div>
    </div>`;

    container.insertAdjacentHTML('beforeend', html);

    const context = SillyTavern.getContext();

    const autoOnLoadInput = /** @type {HTMLInputElement} */ (document.getElementById('scrollToLast_autoOnLoad'));
    const targetSelect = /** @type {HTMLSelectElement} */ (document.getElementById('scrollToLast_target'));
    const positionSelect = /** @type {HTMLSelectElement} */ (document.getElementById('scrollToLast_position'));
    const behaviorSelect = /** @type {HTMLSelectElement} */ (document.getElementById('scrollToLast_behavior'));

    // Reflect stored settings into the controls.
    autoOnLoadInput.checked = settings.autoOnLoad;
    targetSelect.value = settings.target;
    positionSelect.value = settings.position;
    behaviorSelect.value = settings.behavior;

    // Persist on change.
    autoOnLoadInput.addEventListener('change', () => {
        settings.autoOnLoad = autoOnLoadInput.checked;
        context.saveSettingsDebounced();
    });
    targetSelect.addEventListener('change', () => {
        settings.target = /** @type {ScrollToLastSettings['target']} */ (targetSelect.value);
        context.saveSettingsDebounced();
    });
    positionSelect.addEventListener('change', () => {
        settings.position = /** @type {ScrollToLastSettings['position']} */ (positionSelect.value);
        context.saveSettingsDebounced();
    });
    behaviorSelect.addEventListener('change', () => {
        settings.behavior = /** @type {ScrollToLastSettings['behavior']} */ (behaviorSelect.value);
        context.saveSettingsDebounced();
    });
}

jQuery(() => {
    const { eventSource, event_types } = SillyTavern.getContext();

    getSettings(); // seed defaults early
    addSettingsPanel();
    addWandButton();

    eventSource.on(event_types.CHAT_CHANGED, onChatChanged);
});
