var e = () => {
        window.va || (window.va = function(...e) {
            window.vaq || (window.vaq = []), window.vaq.push(e)
        })
    },
    t = `@vercel/analytics`,
    n = `2.0.1`;

function r() {
    return typeof window < `u`
}

function i() {
    return `production`
}

function a(e = `auto`) {
    e === `auto` ? window.vam = i() : window.vam = e
}

function o() {
    return (r() ? window.vam : i()) || `production`
}

function s() {
    return o() === `development`
}

function c(e, t) {
    if (!e || !t) return e;
    let n = e;
    try {
        let e = Object.entries(t);
        for (let [t, r] of e)
            if (!Array.isArray(r)) {
                let e = l(r);
                e.test(n) && (n = n.replace(e, `/[${t}]`))
            }
        for (let [t, r] of e)
            if (Array.isArray(r)) {
                let e = l(r.join(`/`));
                e.test(n) && (n = n.replace(e, `/[...${t}]`))
            }
        return n
    } catch {
        return e
    }
}

function l(e) {
    return RegExp(`/${u(e)}(?=[/?#]|$)`)
}

function u(e) {
    return e.replace(/[.*+?^${}()|[\]\\]/g, `\\$&`)
}

function d(e) {
    return e.scriptSrc ? p(e.scriptSrc) : s() ? `https://va.vercel-scripts.com/v1/script.debug.js` : e.basePath ? p(`${e.basePath}/insights/script.js`) : `/_vercel/insights/script.js`
}

function f(e, r) {
    let i = e;
    if (r) try {
        i = { ...JSON.parse(r)?.analytics,
            ...e
        }
    } catch {}
    a(i.mode);
    let o = {
        sdkn: t + (i.framework ? `/${i.framework}` : ``),
        sdkv: n
    };
    return i.disableAutoTrack && (o.disableAutoTrack = `1`), i.viewEndpoint && (o.viewEndpoint = p(i.viewEndpoint)), i.eventEndpoint && (o.eventEndpoint = p(i.eventEndpoint)), i.sessionEndpoint && (o.sessionEndpoint = p(i.sessionEndpoint)), s() && i.debug === !1 && (o.debug = `false`), i.dsn && (o.dsn = i.dsn), i.endpoint ? o.endpoint = i.endpoint : i.basePath && (o.endpoint = p(`${i.basePath}/insights`)), {
        beforeSend: i.beforeSend,
        src: d(i),
        dataset: o
    }
}

function p(e) {
    return e.startsWith(`http://`) || e.startsWith(`https://`) || e.startsWith(`/`) ? e : `/${e}`
}

function m(t = {
    debug: !0
}, n) {
    var i;
    if (!r()) return;
    let {
        beforeSend: a,
        src: o,
        dataset: c
    } = f(t, n);
    if (e(), a && ((i = window.va) == null || i.call(window, `beforeSend`, a)), document.head.querySelector(`script[src*="${o}"]`)) return;
    let l = document.createElement(`script`);
    l.src = o;
    for (let [e, t] of Object.entries(c)) l.dataset[e] = t;
    l.defer = !0, l.onerror = () => {
        let e = s() ? `Please check if any ad blockers are enabled and try again.` : `Be sure to enable Web Analytics for your project and deploy again. See https://vercel.com/docs/analytics/quickstart for more information.`;
        console.log(`[Vercel Web Analytics] Failed to load script from ${o}. ${e}`)
    }, document.head.appendChild(l)
}

function h({
    route: e,
    path: t
}) {
    var n;
    (n = window.va) == null || n.call(window, `pageview`, {
        route: e,
        path: t
    })
}

function g() {
    try {
        return
    } catch {}
}

function _() {
    try {
        return `{"analytics":{"scriptSrc":"db3eea0bd7aac2fc/script.js","viewEndpoint":"db3eea0bd7aac2fc/view","eventEndpoint":"db3eea0bd7aac2fc/event","sessionEndpoint":"db3eea0bd7aac2fc/session"},"speedInsights":{"scriptSrc":"30eb5707213c5485/script.js","endpoint":"30eb5707213c5485/vitals"}}`
    } catch {}
}
customElements.define(`vercel-analytics`, class extends HTMLElement {
    constructor() {
        super();
        try {
            let e = JSON.parse(this.dataset.props ?? `{}`),
                t = JSON.parse(this.dataset.params ?? `{}`);
            m({ ...e,
                disableAutoTrack: !0,
                framework: `astro`,
                basePath: g(),
                beforeSend: window.webAnalyticsBeforeSend
            }, _());
            let n = this.dataset.pathname;
            h({
                route: c(n ?? ``, t),
                path: n
            })
        } catch (e) {
            throw Error(`Failed to parse WebAnalytics properties: ${e}`)
        }
    }
});