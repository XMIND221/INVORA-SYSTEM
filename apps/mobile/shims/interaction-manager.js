'use strict';

/**
 * React Native 0.88 a retiré InteractionManager.
 * Ce module garde le même contrat pour que chaque écran et chaque librairie
 * puisse encore différer un travail sans faire planter l'application.
 */
let nextHandle = 0;

const InteractionManager = {
  Events: {
    interactionStart: 'interactionStart',
    interactionComplete: 'interactionComplete',
  },

  runAfterInteractions(task) {
    let cancelled = false;
    let idleId = null;
    let timer = null;

    const promise = new Promise((resolve, reject) => {
      const run = () => {
        if (cancelled) return;
        try {
          if (typeof task === 'function') {
            resolve(task());
            return;
          }
          if (task && typeof task.run === 'function') {
            resolve(task.run());
            return;
          }
          resolve(undefined);
        } catch (error) {
          reject(error);
        }
      };

      if (typeof requestIdleCallback === 'function') {
        idleId = requestIdleCallback(run);
      } else {
        timer = setTimeout(run, 1);
      }
    });

    return {
      then: promise.then.bind(promise),
      done: promise.then.bind(promise),
      cancel() {
        cancelled = true;
        if (idleId != null && typeof cancelIdleCallback === 'function') {
          cancelIdleCallback(idleId);
        }
        if (timer != null) clearTimeout(timer);
      },
    };
  },

  createInteractionHandle() {
    nextHandle += 1;
    return nextHandle;
  },

  clearInteractionHandle() {},

  addListener() {
    return { remove() {} };
  },

  setDeadline() {},
};

module.exports = InteractionManager;
