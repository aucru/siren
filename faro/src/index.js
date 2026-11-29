import {
    initializeFaro,
    getWebInstrumentations,
    LogLevel,
} from "@grafana/faro-web-sdk";

import {
    TracingInstrumentation,
} from "@grafana/faro-web-tracing";

(() => {
    'use strict';

    if (window.__CAD_FARO_INITIALIZED__) {
        return;
    }

    const script = document.currentScript;
    const config = script?.dataset ?? {};

    const app = {
        name: config.app || window.location.hostname,
        namespace: config.namespace || 'default',
        environment: config.environment || 'prod',
        version: config.version || 'unknown',
    }

    const url = config.collector ||
        new URL('/collect', script.src).href;

    try {
        const faro = initializeFaro({
            url,
            app,

            sessionTracking: {
                samplingRate: 1,
            },

            consoleInstrumentation: {
                disabledLevels: [
                    LogLevel.TRACE,
                    LogLevel.DEBUG,
                    LogLevel.LOG,
                    LogLevel.INFO,
                ],
            },

            ignoreUrls: [
                url,
            ],

            instrumentations: [
                ...getWebInstrumentations({
                    captureConsole: true,
                }),

                new TracingInstrumentation(),
            ]
        });

        window.__CAD_FARO_INITIALIZED__ = true;
    } catch (error) {
        console.warn('[CAD Faro] Initialize failed with error', error);
    }
})();
