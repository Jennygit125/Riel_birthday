import './css/style.css';

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const continueLink = document.querySelector('[data-text-intro-continue]');
const chatText = document.querySelector('[data-chat-text]');
const chatInput = document.querySelector('[data-chat-input]');
const chatSend = document.querySelector('[data-chat-send]');
const chatBubble = document.querySelector('[data-chat-bubble]');

const redirectUrl =
    typeof window !== 'undefined' && window.location.protocol === 'file:'
        ? new URL('page.html', window.location.href).href
        : '/page';

const scenes = {
    hello: document.querySelector('[data-text-scene="hello"]'),
    chat: document.querySelector('[data-text-scene="chat"]'),
    stopped: document.querySelector('[data-text-scene="stopped"]'),
    special: document.querySelector('[data-text-scene="special"]'),
    because: document.querySelector('[data-text-scene="because"]'),
    so: document.querySelector('[data-text-scene="so"]'),
    final: document.querySelector('[data-text-scene="final"]'),
};

const chatMessage = 'Happy birthday to you!! Yeee! Many many happy returns...';
const timers = [];
let hasRedirected = false;

const wait = (delayMs) =>
    new Promise((resolve) => {
        const timerId = window.setTimeout(resolve, prefersReducedMotion ? Math.min(delayMs, 260) : delayMs);
        timers.push(timerId);
    });

const redirectToBirthdayPage = () => {
    if (hasRedirected) return;
    hasRedirected = true;
    timers.forEach((timerId) => window.clearTimeout(timerId));
    window.location.href = redirectUrl;
};

const setScene = (name) => {
    Object.entries(scenes).forEach(([sceneName, scene]) => {
        if (!scene) return;
        scene.classList.toggle('is-active', sceneName === name);
        scene.classList.remove('is-leaving');
    });
};

const revealSceneItems = async (name, holdMs = 1000) => {
    setScene(name);
    const scene = scenes[name];
    const items = scene ? scene.querySelectorAll('[data-sequence-item]') : [];

    items.forEach((item) => item.classList.remove('is-visible'));

    for (const item of items) {
        await wait(520);
        item.classList.add('is-visible');
    }

    await wait(holdMs);
    if (scene) scene.classList.add('is-leaving');
    await wait(360);
};

const typeChatMessage = async () => {
    setScene('chat');
    if (!chatText || !chatInput || !chatSend || !chatBubble) {
        await wait(1200);
        return;
    }

    chatText.textContent = '';
    chatBubble.classList.remove('is-sent');
    chatInput.classList.add('is-typing');
    chatSend.classList.remove('is-sent');

    const typingDelay = prefersReducedMotion ? 0 : 42;
    for (const character of chatMessage) {
        chatText.textContent += character;
        if (typingDelay) {
            await wait(typingDelay);
        }
    }

    chatInput.classList.remove('is-typing');
    await wait(850);
    chatSend.classList.add('is-sent');
    chatBubble.classList.add('is-sent');
    await wait(1900);
    scenes.chat.classList.add('is-leaving');
    await wait(640);
};

const playSequence = async () => {
    await revealSceneItems('hello', 2800);
    await typeChatMessage();
    await revealSceneItems('stopped', 2800);
    await revealSceneItems('special', 2900);
    await revealSceneItems('because', 3000);
    setScene('so');
    await wait(2800);
    scenes.so?.classList.add('is-leaving');
    await wait(740);
    await revealSceneItems('final', 3800);
    redirectToBirthdayPage();
};

if (continueLink) {
    continueLink.href = redirectUrl;
    continueLink.addEventListener('click', (event) => {
        event.preventDefault();
        redirectToBirthdayPage();
    });
}

window.setTimeout(() => {
    if (!hasRedirected && continueLink) {
        continueLink.hidden = false;
    }
}, prefersReducedMotion ? 9000 : 34000);

playSequence().catch(() => {
    if (continueLink) {
        continueLink.hidden = false;
    }
});
