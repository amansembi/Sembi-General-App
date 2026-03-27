let onLogout: (() => void) | null = null;

export const setOnLogout = (cb: () => void) => {
    onLogout = cb;
};

export const runLogoutCallbacks = () => {
    onLogout?.();
};
