let stopCurrent: (() => void) | null = null;

/** Stops whatever else is playing on the page. The new owner's callback runs when it is interrupted in turn. */
export function takeAudioFocus(stop: () => void) {
  stopCurrent?.();
  stopCurrent = stop;
}

export function releaseAudioFocus() {
  stopCurrent = null;
}
