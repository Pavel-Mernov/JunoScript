const express = require('express')

/**
 * @typedef {object} Express
 * @property {(pathOrMiddleware: string | Middleware | ExpressRouter, ...middleware: (Middleware | ExpressRouter)[]) => void} use
 * @property {(port: number, host: string) => ListeningServer} listen
 * @property {ExpressRouter['all']} all
 * @property {ExpressRouter['route']} route
 */

/**
 * @typedef {object} ExpressRouter
 * @property {(path: string, callback: Middleware) => void} all
 * @property {(path: string) => Record<string, (callback: Middleware) => void>} route
 */

/** @typedef {(request: any, reply: ExpressReply, next: (error?: unknown) => void) => void | Promise<void>} Middleware */

/**
 * @typedef {object} ExpressReply
 * @property {(status: number) => ExpressReply} status
 * @property {(name: string, value: string | string[]) => ExpressReply} set
 * @property {(name: string) => string | undefined} get
 * @property {(name: string) => ExpressReply} type
 * @property {() => ExpressReply} end
 * @property {(body: string) => ExpressReply} send
 * @property {(body: unknown) => ExpressReply} json
 */

/**
 * @typedef {object} ParserOptions
 * @property {string | number} [limit]
 * @property {boolean} [inflate]
 * @property {string | string[]} [type]
 * @property {boolean} [strict]
 * @property {string} [defaultCharset]
 */

/**
 * @template T
 * @typedef {object} ResponseDescription
 * @property {number} [status]
 * @property {Record<string, string | string[]>} [headers]
 * @property {T} [body]
 */

/**
 * @typedef {object} ListeningServer
 * @property {() => ({port: number, address: string, family: string} | null)} address
 * @property {() => ListeningServer} close
 */

/** @returns {Express} */
function createApp() {
    return express()
}

// JunoScript object literals have an enumerable toString method.
/**
 * @template T
 * @param {Record<string, T>} record
 * @returns {[string, T][]}
 */
function entries(record) {
    return Object.entries(record).filter(([key, value]) => key !== 'toString' || typeof value !== 'function')
}

module.exports = {
    createApp,
    /**
     * @param {Express} app
     * @param {number} port
     * @param {string} host
     * @returns {ListeningServer}
     */
    listen(app, port, host) {
        return app.listen(port, host)
    },
    /**
     * @param {Express} app
     * @param {string} prefix
     * @returns {ExpressRouter}
     */
    createRouter(app, prefix) {
        const router = express.Router()
        app.use(prefix, router)
        return router
    },
    /**
     * @param {Express} app
     * @param {boolean | ParserOptions | null | undefined} json
     * @param {boolean | ParserOptions | null | undefined} text
     * @returns {void}
     */
    configureBody(app, json, text) {
        if (json) app.use(express.json(json === true ? undefined : json))
        if (text) app.use(express.text(text === true ? undefined : text))
    },
    /**
     * @template T
     * @param {Record<string, T | Record<string, T>>} routes
     * @returns {[string, T][]}
     */
    routeEntries(routes) {
        return entries(routes).flatMap(([path, endpoint]) => {
            if (!path.startsWith('/') || typeof endpoint === 'function' || Array.isArray(endpoint)
                || endpoint?.__junoFunction || Object.hasOwn(endpoint ?? {}, 'validateBody')) {
                return [[path, /** @type {T} */ (endpoint)]]
            }
            return entries(/** @type {Record<string, T>} */ (endpoint)).map(([method, handler]) => [`${method} ${path}`, handler])
        })
    },
    /**
     * @param {Express | ExpressRouter} target
     * @param {string} key
     * @param {Middleware} callback
     * @returns {void}
     */
    registerRoute(target, key, callback) {
        if (key.startsWith('/')) {
            target.all(key, callback)
            return
        }
        const match = /^(GET|POST|PUT|PATCH|DELETE|HEAD|OPTIONS|ALL)\s+(\/.*)$/i.exec(key)
        if (!match) throw new TypeError(`Invalid route: ${key}. Expected METHOD /path or /path.`)
        target.route(match[2])[match[1].toLowerCase()](callback)
    },
    /**
     * @template T
     * @param {ResponseDescription<T>} response
     * @param {ExpressReply} reply
     * @returns {ExpressReply}
     */
    sendResponse(response, reply) {
        reply.status(response.status ?? 200)
        if (response.headers) {
            for (const [name, value] of entries(response.headers)) reply.set(name, value)
        }
        if (response.body == null) return reply.end()
        if (typeof response.body === 'string') {
            if (!reply.get('Content-Type')) reply.type('text/plain')
            return reply.send(response.body)
        }
        return reply.json(response.body)
    },
    entries,
}
