var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// .wrangler/tmp/bundle-9qLhq5/strip-cf-connecting-ip-header.js
function stripCfConnectingIPHeader(input, init) {
  const request = new Request(input, init);
  request.headers.delete("CF-Connecting-IP");
  return request;
}
__name(stripCfConnectingIPHeader, "stripCfConnectingIPHeader");
globalThis.fetch = new Proxy(globalThis.fetch, {
  apply(target, thisArg, argArray) {
    return Reflect.apply(target, thisArg, [
      stripCfConnectingIPHeader.apply(null, argArray)
    ]);
  }
});

// worker/node_modules/hono/dist/compose.js
var compose = /* @__PURE__ */ __name((middleware, onError, onNotFound) => {
  return (context, next) => {
    let index = -1;
    return dispatch(0);
    async function dispatch(i) {
      if (i <= index) {
        throw new Error("next() called multiple times");
      }
      index = i;
      let res;
      let isError = false;
      let handler;
      if (middleware[i]) {
        handler = middleware[i][0][0];
        context.req.routeIndex = i;
      } else {
        handler = i === middleware.length && next || void 0;
      }
      if (handler) {
        try {
          res = await handler(context, () => dispatch(i + 1));
        } catch (err) {
          if (err instanceof Error && onError) {
            context.error = err;
            res = await onError(err, context);
            isError = true;
          } else {
            throw err;
          }
        }
      } else {
        if (context.finalized === false && onNotFound) {
          res = await onNotFound(context);
        }
      }
      if (res && (context.finalized === false || isError)) {
        context.res = res;
      }
      return context;
    }
    __name(dispatch, "dispatch");
  };
}, "compose");

// worker/node_modules/hono/dist/request/constants.js
var GET_MATCH_RESULT = /* @__PURE__ */ Symbol();

// worker/node_modules/hono/dist/utils/body.js
var parseBody = /* @__PURE__ */ __name(async (request, options = /* @__PURE__ */ Object.create(null)) => {
  const { all = false, dot = false } = options;
  const headers = request instanceof HonoRequest ? request.raw.headers : request.headers;
  const contentType = headers.get("Content-Type");
  if (contentType?.startsWith("multipart/form-data") || contentType?.startsWith("application/x-www-form-urlencoded")) {
    return parseFormData(request, { all, dot });
  }
  return {};
}, "parseBody");
async function parseFormData(request, options) {
  const formData = await request.formData();
  if (formData) {
    return convertFormDataToBodyData(formData, options);
  }
  return {};
}
__name(parseFormData, "parseFormData");
function convertFormDataToBodyData(formData, options) {
  const form = /* @__PURE__ */ Object.create(null);
  formData.forEach((value, key) => {
    const shouldParseAllValues = options.all || key.endsWith("[]");
    if (!shouldParseAllValues) {
      form[key] = value;
    } else {
      handleParsingAllValues(form, key, value);
    }
  });
  if (options.dot) {
    Object.entries(form).forEach(([key, value]) => {
      const shouldParseDotValues = key.includes(".");
      if (shouldParseDotValues) {
        handleParsingNestedValues(form, key, value);
        delete form[key];
      }
    });
  }
  return form;
}
__name(convertFormDataToBodyData, "convertFormDataToBodyData");
var handleParsingAllValues = /* @__PURE__ */ __name((form, key, value) => {
  if (form[key] !== void 0) {
    if (Array.isArray(form[key])) {
      ;
      form[key].push(value);
    } else {
      form[key] = [form[key], value];
    }
  } else {
    if (!key.endsWith("[]")) {
      form[key] = value;
    } else {
      form[key] = [value];
    }
  }
}, "handleParsingAllValues");
var handleParsingNestedValues = /* @__PURE__ */ __name((form, key, value) => {
  let nestedForm = form;
  const keys = key.split(".");
  keys.forEach((key2, index) => {
    if (index === keys.length - 1) {
      nestedForm[key2] = value;
    } else {
      if (!nestedForm[key2] || typeof nestedForm[key2] !== "object" || Array.isArray(nestedForm[key2]) || nestedForm[key2] instanceof File) {
        nestedForm[key2] = /* @__PURE__ */ Object.create(null);
      }
      nestedForm = nestedForm[key2];
    }
  });
}, "handleParsingNestedValues");

// worker/node_modules/hono/dist/utils/url.js
var splitPath = /* @__PURE__ */ __name((path) => {
  const paths = path.split("/");
  if (paths[0] === "") {
    paths.shift();
  }
  return paths;
}, "splitPath");
var splitRoutingPath = /* @__PURE__ */ __name((routePath) => {
  const { groups, path } = extractGroupsFromPath(routePath);
  const paths = splitPath(path);
  return replaceGroupMarks(paths, groups);
}, "splitRoutingPath");
var extractGroupsFromPath = /* @__PURE__ */ __name((path) => {
  const groups = [];
  path = path.replace(/\{[^}]+\}/g, (match2, index) => {
    const mark = `@${index}`;
    groups.push([mark, match2]);
    return mark;
  });
  return { groups, path };
}, "extractGroupsFromPath");
var replaceGroupMarks = /* @__PURE__ */ __name((paths, groups) => {
  for (let i = groups.length - 1; i >= 0; i--) {
    const [mark] = groups[i];
    for (let j = paths.length - 1; j >= 0; j--) {
      if (paths[j].includes(mark)) {
        paths[j] = paths[j].replace(mark, groups[i][1]);
        break;
      }
    }
  }
  return paths;
}, "replaceGroupMarks");
var patternCache = {};
var getPattern = /* @__PURE__ */ __name((label, next) => {
  if (label === "*") {
    return "*";
  }
  const match2 = label.match(/^\:([^\{\}]+)(?:\{(.+)\})?$/);
  if (match2) {
    const cacheKey = `${label}#${next}`;
    if (!patternCache[cacheKey]) {
      if (match2[2]) {
        patternCache[cacheKey] = next && next[0] !== ":" && next[0] !== "*" ? [cacheKey, match2[1], new RegExp(`^${match2[2]}(?=/${next})`)] : [label, match2[1], new RegExp(`^${match2[2]}$`)];
      } else {
        patternCache[cacheKey] = [label, match2[1], true];
      }
    }
    return patternCache[cacheKey];
  }
  return null;
}, "getPattern");
var tryDecode = /* @__PURE__ */ __name((str, decoder) => {
  try {
    return decoder(str);
  } catch {
    return str.replace(/(?:%[0-9A-Fa-f]{2})+/g, (match2) => {
      try {
        return decoder(match2);
      } catch {
        return match2;
      }
    });
  }
}, "tryDecode");
var tryDecodeURI = /* @__PURE__ */ __name((str) => tryDecode(str, decodeURI), "tryDecodeURI");
var getPath = /* @__PURE__ */ __name((request) => {
  const url = request.url;
  const start = url.indexOf("/", url.indexOf(":") + 4);
  let i = start;
  for (; i < url.length; i++) {
    const charCode = url.charCodeAt(i);
    if (charCode === 37) {
      const queryIndex = url.indexOf("?", i);
      const hashIndex = url.indexOf("#", i);
      const end = queryIndex === -1 ? hashIndex === -1 ? void 0 : hashIndex : hashIndex === -1 ? queryIndex : Math.min(queryIndex, hashIndex);
      const path = url.slice(start, end);
      return tryDecodeURI(path.includes("%25") ? path.replace(/%25/g, "%2525") : path);
    } else if (charCode === 63 || charCode === 35) {
      break;
    }
  }
  return url.slice(start, i);
}, "getPath");
var getPathNoStrict = /* @__PURE__ */ __name((request) => {
  const result = getPath(request);
  return result.length > 1 && result.at(-1) === "/" ? result.slice(0, -1) : result;
}, "getPathNoStrict");
var mergePath = /* @__PURE__ */ __name((base, sub, ...rest) => {
  if (rest.length) {
    sub = mergePath(sub, ...rest);
  }
  return `${base?.[0] === "/" ? "" : "/"}${base}${sub === "/" ? "" : `${base?.at(-1) === "/" ? "" : "/"}${sub?.[0] === "/" ? sub.slice(1) : sub}`}`;
}, "mergePath");
var checkOptionalParameter = /* @__PURE__ */ __name((path) => {
  if (path.charCodeAt(path.length - 1) !== 63 || !path.includes(":")) {
    return null;
  }
  const segments = path.split("/");
  const results = [];
  let basePath = "";
  segments.forEach((segment) => {
    if (segment !== "" && !/\:/.test(segment)) {
      basePath += "/" + segment;
    } else if (/\:/.test(segment)) {
      if (/\?/.test(segment)) {
        if (results.length === 0 && basePath === "") {
          results.push("/");
        } else {
          results.push(basePath);
        }
        const optionalSegment = segment.replace("?", "");
        basePath += "/" + optionalSegment;
        results.push(basePath);
      } else {
        basePath += "/" + segment;
      }
    }
  });
  return results.filter((v, i, a) => a.indexOf(v) === i);
}, "checkOptionalParameter");
var _decodeURI = /* @__PURE__ */ __name((value) => {
  if (!/[%+]/.test(value)) {
    return value;
  }
  if (value.indexOf("+") !== -1) {
    value = value.replace(/\+/g, " ");
  }
  return value.indexOf("%") !== -1 ? tryDecode(value, decodeURIComponent_) : value;
}, "_decodeURI");
var _getQueryParam = /* @__PURE__ */ __name((url, key, multiple) => {
  let encoded;
  if (!multiple && key && !/[%+]/.test(key)) {
    let keyIndex2 = url.indexOf("?", 8);
    if (keyIndex2 === -1) {
      return void 0;
    }
    if (!url.startsWith(key, keyIndex2 + 1)) {
      keyIndex2 = url.indexOf(`&${key}`, keyIndex2 + 1);
    }
    while (keyIndex2 !== -1) {
      const trailingKeyCode = url.charCodeAt(keyIndex2 + key.length + 1);
      if (trailingKeyCode === 61) {
        const valueIndex = keyIndex2 + key.length + 2;
        const endIndex = url.indexOf("&", valueIndex);
        return _decodeURI(url.slice(valueIndex, endIndex === -1 ? void 0 : endIndex));
      } else if (trailingKeyCode == 38 || isNaN(trailingKeyCode)) {
        return "";
      }
      keyIndex2 = url.indexOf(`&${key}`, keyIndex2 + 1);
    }
    encoded = /[%+]/.test(url);
    if (!encoded) {
      return void 0;
    }
  }
  const results = {};
  encoded ??= /[%+]/.test(url);
  let keyIndex = url.indexOf("?", 8);
  while (keyIndex !== -1) {
    const nextKeyIndex = url.indexOf("&", keyIndex + 1);
    let valueIndex = url.indexOf("=", keyIndex);
    if (valueIndex > nextKeyIndex && nextKeyIndex !== -1) {
      valueIndex = -1;
    }
    let name = url.slice(
      keyIndex + 1,
      valueIndex === -1 ? nextKeyIndex === -1 ? void 0 : nextKeyIndex : valueIndex
    );
    if (encoded) {
      name = _decodeURI(name);
    }
    keyIndex = nextKeyIndex;
    if (name === "") {
      continue;
    }
    let value;
    if (valueIndex === -1) {
      value = "";
    } else {
      value = url.slice(valueIndex + 1, nextKeyIndex === -1 ? void 0 : nextKeyIndex);
      if (encoded) {
        value = _decodeURI(value);
      }
    }
    if (multiple) {
      if (!(results[name] && Array.isArray(results[name]))) {
        results[name] = [];
      }
      ;
      results[name].push(value);
    } else {
      results[name] ??= value;
    }
  }
  return key ? results[key] : results;
}, "_getQueryParam");
var getQueryParam = _getQueryParam;
var getQueryParams = /* @__PURE__ */ __name((url, key) => {
  return _getQueryParam(url, key, true);
}, "getQueryParams");
var decodeURIComponent_ = decodeURIComponent;

// worker/node_modules/hono/dist/request.js
var tryDecodeURIComponent = /* @__PURE__ */ __name((str) => tryDecode(str, decodeURIComponent_), "tryDecodeURIComponent");
var HonoRequest = /* @__PURE__ */ __name(class {
  /**
   * `.raw` can get the raw Request object.
   *
   * @see {@link https://hono.dev/docs/api/request#raw}
   *
   * @example
   * ```ts
   * // For Cloudflare Workers
   * app.post('/', async (c) => {
   *   const metadata = c.req.raw.cf?.hostMetadata?
   *   ...
   * })
   * ```
   */
  raw;
  #validatedData;
  // Short name of validatedData
  #matchResult;
  routeIndex = 0;
  /**
   * `.path` can get the pathname of the request.
   *
   * @see {@link https://hono.dev/docs/api/request#path}
   *
   * @example
   * ```ts
   * app.get('/about/me', (c) => {
   *   const pathname = c.req.path // `/about/me`
   * })
   * ```
   */
  path;
  bodyCache = {};
  constructor(request, path = "/", matchResult = [[]]) {
    this.raw = request;
    this.path = path;
    this.#matchResult = matchResult;
    this.#validatedData = {};
  }
  param(key) {
    return key ? this.#getDecodedParam(key) : this.#getAllDecodedParams();
  }
  #getDecodedParam(key) {
    const paramKey = this.#matchResult[0][this.routeIndex][1][key];
    const param = this.#getParamValue(paramKey);
    return param && /\%/.test(param) ? tryDecodeURIComponent(param) : param;
  }
  #getAllDecodedParams() {
    const decoded = {};
    const keys = Object.keys(this.#matchResult[0][this.routeIndex][1]);
    for (const key of keys) {
      const value = this.#getParamValue(this.#matchResult[0][this.routeIndex][1][key]);
      if (value !== void 0) {
        decoded[key] = /\%/.test(value) ? tryDecodeURIComponent(value) : value;
      }
    }
    return decoded;
  }
  #getParamValue(paramKey) {
    return this.#matchResult[1] ? this.#matchResult[1][paramKey] : paramKey;
  }
  query(key) {
    return getQueryParam(this.url, key);
  }
  queries(key) {
    return getQueryParams(this.url, key);
  }
  header(name) {
    if (name) {
      return this.raw.headers.get(name) ?? void 0;
    }
    const headerData = {};
    this.raw.headers.forEach((value, key) => {
      headerData[key] = value;
    });
    return headerData;
  }
  async parseBody(options) {
    return this.bodyCache.parsedBody ??= await parseBody(this, options);
  }
  #cachedBody = (key) => {
    const { bodyCache, raw: raw2 } = this;
    const cachedBody = bodyCache[key];
    if (cachedBody) {
      return cachedBody;
    }
    const anyCachedKey = Object.keys(bodyCache)[0];
    if (anyCachedKey) {
      return bodyCache[anyCachedKey].then((body) => {
        if (anyCachedKey === "json") {
          body = JSON.stringify(body);
        }
        return new Response(body)[key]();
      });
    }
    return bodyCache[key] = raw2[key]();
  };
  /**
   * `.json()` can parse Request body of type `application/json`
   *
   * @see {@link https://hono.dev/docs/api/request#json}
   *
   * @example
   * ```ts
   * app.post('/entry', async (c) => {
   *   const body = await c.req.json()
   * })
   * ```
   */
  json() {
    return this.#cachedBody("text").then((text) => JSON.parse(text));
  }
  /**
   * `.text()` can parse Request body of type `text/plain`
   *
   * @see {@link https://hono.dev/docs/api/request#text}
   *
   * @example
   * ```ts
   * app.post('/entry', async (c) => {
   *   const body = await c.req.text()
   * })
   * ```
   */
  text() {
    return this.#cachedBody("text");
  }
  /**
   * `.arrayBuffer()` parse Request body as an `ArrayBuffer`
   *
   * @see {@link https://hono.dev/docs/api/request#arraybuffer}
   *
   * @example
   * ```ts
   * app.post('/entry', async (c) => {
   *   const body = await c.req.arrayBuffer()
   * })
   * ```
   */
  arrayBuffer() {
    return this.#cachedBody("arrayBuffer");
  }
  /**
   * Parses the request body as a `Blob`.
   * @example
   * ```ts
   * app.post('/entry', async (c) => {
   *   const body = await c.req.blob();
   * });
   * ```
   * @see https://hono.dev/docs/api/request#blob
   */
  blob() {
    return this.#cachedBody("blob");
  }
  /**
   * Parses the request body as `FormData`.
   * @example
   * ```ts
   * app.post('/entry', async (c) => {
   *   const body = await c.req.formData();
   * });
   * ```
   * @see https://hono.dev/docs/api/request#formdata
   */
  formData() {
    return this.#cachedBody("formData");
  }
  /**
   * Adds validated data to the request.
   *
   * @param target - The target of the validation.
   * @param data - The validated data to add.
   */
  addValidatedData(target, data) {
    this.#validatedData[target] = data;
  }
  valid(target) {
    return this.#validatedData[target];
  }
  /**
   * `.url()` can get the request url strings.
   *
   * @see {@link https://hono.dev/docs/api/request#url}
   *
   * @example
   * ```ts
   * app.get('/about/me', (c) => {
   *   const url = c.req.url // `http://localhost:8787/about/me`
   *   ...
   * })
   * ```
   */
  get url() {
    return this.raw.url;
  }
  /**
   * `.method()` can get the method name of the request.
   *
   * @see {@link https://hono.dev/docs/api/request#method}
   *
   * @example
   * ```ts
   * app.get('/about/me', (c) => {
   *   const method = c.req.method // `GET`
   * })
   * ```
   */
  get method() {
    return this.raw.method;
  }
  get [GET_MATCH_RESULT]() {
    return this.#matchResult;
  }
  /**
   * `.matchedRoutes()` can return a matched route in the handler
   *
   * @deprecated
   *
   * Use matchedRoutes helper defined in "hono/route" instead.
   *
   * @see {@link https://hono.dev/docs/api/request#matchedroutes}
   *
   * @example
   * ```ts
   * app.use('*', async function logger(c, next) {
   *   await next()
   *   c.req.matchedRoutes.forEach(({ handler, method, path }, i) => {
   *     const name = handler.name || (handler.length < 2 ? '[handler]' : '[middleware]')
   *     console.log(
   *       method,
   *       ' ',
   *       path,
   *       ' '.repeat(Math.max(10 - path.length, 0)),
   *       name,
   *       i === c.req.routeIndex ? '<- respond from here' : ''
   *     )
   *   })
   * })
   * ```
   */
  get matchedRoutes() {
    return this.#matchResult[0].map(([[, route]]) => route);
  }
  /**
   * `routePath()` can retrieve the path registered within the handler
   *
   * @deprecated
   *
   * Use routePath helper defined in "hono/route" instead.
   *
   * @see {@link https://hono.dev/docs/api/request#routepath}
   *
   * @example
   * ```ts
   * app.get('/posts/:id', (c) => {
   *   return c.json({ path: c.req.routePath })
   * })
   * ```
   */
  get routePath() {
    return this.#matchResult[0].map(([[, route]]) => route)[this.routeIndex].path;
  }
}, "HonoRequest");

// worker/node_modules/hono/dist/utils/html.js
var HtmlEscapedCallbackPhase = {
  Stringify: 1,
  BeforeStream: 2,
  Stream: 3
};
var raw = /* @__PURE__ */ __name((value, callbacks) => {
  const escapedString = new String(value);
  escapedString.isEscaped = true;
  escapedString.callbacks = callbacks;
  return escapedString;
}, "raw");
var resolveCallback = /* @__PURE__ */ __name(async (str, phase, preserveCallbacks, context, buffer) => {
  if (typeof str === "object" && !(str instanceof String)) {
    if (!(str instanceof Promise)) {
      str = str.toString();
    }
    if (str instanceof Promise) {
      str = await str;
    }
  }
  const callbacks = str.callbacks;
  if (!callbacks?.length) {
    return Promise.resolve(str);
  }
  if (buffer) {
    buffer[0] += str;
  } else {
    buffer = [str];
  }
  const resStr = Promise.all(callbacks.map((c) => c({ phase, buffer, context }))).then(
    (res) => Promise.all(
      res.filter(Boolean).map((str2) => resolveCallback(str2, phase, false, context, buffer))
    ).then(() => buffer[0])
  );
  if (preserveCallbacks) {
    return raw(await resStr, callbacks);
  } else {
    return resStr;
  }
}, "resolveCallback");

// worker/node_modules/hono/dist/context.js
var TEXT_PLAIN = "text/plain; charset=UTF-8";
var setDefaultContentType = /* @__PURE__ */ __name((contentType, headers) => {
  return {
    "Content-Type": contentType,
    ...headers
  };
}, "setDefaultContentType");
var createResponseInstance = /* @__PURE__ */ __name((body, init) => new Response(body, init), "createResponseInstance");
var Context = /* @__PURE__ */ __name(class {
  #rawRequest;
  #req;
  /**
   * `.env` can get bindings (environment variables, secrets, KV namespaces, D1 database, R2 bucket etc.) in Cloudflare Workers.
   *
   * @see {@link https://hono.dev/docs/api/context#env}
   *
   * @example
   * ```ts
   * // Environment object for Cloudflare Workers
   * app.get('*', async c => {
   *   const counter = c.env.COUNTER
   * })
   * ```
   */
  env = {};
  #var;
  finalized = false;
  /**
   * `.error` can get the error object from the middleware if the Handler throws an error.
   *
   * @see {@link https://hono.dev/docs/api/context#error}
   *
   * @example
   * ```ts
   * app.use('*', async (c, next) => {
   *   await next()
   *   if (c.error) {
   *     // do something...
   *   }
   * })
   * ```
   */
  error;
  #status;
  #executionCtx;
  #res;
  #layout;
  #renderer;
  #notFoundHandler;
  #preparedHeaders;
  #matchResult;
  #path;
  /**
   * Creates an instance of the Context class.
   *
   * @param req - The Request object.
   * @param options - Optional configuration options for the context.
   */
  constructor(req, options) {
    this.#rawRequest = req;
    if (options) {
      this.#executionCtx = options.executionCtx;
      this.env = options.env;
      this.#notFoundHandler = options.notFoundHandler;
      this.#path = options.path;
      this.#matchResult = options.matchResult;
    }
  }
  /**
   * `.req` is the instance of {@link HonoRequest}.
   */
  get req() {
    this.#req ??= new HonoRequest(this.#rawRequest, this.#path, this.#matchResult);
    return this.#req;
  }
  /**
   * @see {@link https://hono.dev/docs/api/context#event}
   * The FetchEvent associated with the current request.
   *
   * @throws Will throw an error if the context does not have a FetchEvent.
   */
  get event() {
    if (this.#executionCtx && "respondWith" in this.#executionCtx) {
      return this.#executionCtx;
    } else {
      throw Error("This context has no FetchEvent");
    }
  }
  /**
   * @see {@link https://hono.dev/docs/api/context#executionctx}
   * The ExecutionContext associated with the current request.
   *
   * @throws Will throw an error if the context does not have an ExecutionContext.
   */
  get executionCtx() {
    if (this.#executionCtx) {
      return this.#executionCtx;
    } else {
      throw Error("This context has no ExecutionContext");
    }
  }
  /**
   * @see {@link https://hono.dev/docs/api/context#res}
   * The Response object for the current request.
   */
  get res() {
    return this.#res ||= createResponseInstance(null, {
      headers: this.#preparedHeaders ??= new Headers()
    });
  }
  /**
   * Sets the Response object for the current request.
   *
   * @param _res - The Response object to set.
   */
  set res(_res) {
    if (this.#res && _res) {
      _res = createResponseInstance(_res.body, _res);
      for (const [k, v] of this.#res.headers.entries()) {
        if (k === "content-type") {
          continue;
        }
        if (k === "set-cookie") {
          const cookies = this.#res.headers.getSetCookie();
          _res.headers.delete("set-cookie");
          for (const cookie of cookies) {
            _res.headers.append("set-cookie", cookie);
          }
        } else {
          _res.headers.set(k, v);
        }
      }
    }
    this.#res = _res;
    this.finalized = true;
  }
  /**
   * `.render()` can create a response within a layout.
   *
   * @see {@link https://hono.dev/docs/api/context#render-setrenderer}
   *
   * @example
   * ```ts
   * app.get('/', (c) => {
   *   return c.render('Hello!')
   * })
   * ```
   */
  render = (...args) => {
    this.#renderer ??= (content) => this.html(content);
    return this.#renderer(...args);
  };
  /**
   * Sets the layout for the response.
   *
   * @param layout - The layout to set.
   * @returns The layout function.
   */
  setLayout = (layout) => this.#layout = layout;
  /**
   * Gets the current layout for the response.
   *
   * @returns The current layout function.
   */
  getLayout = () => this.#layout;
  /**
   * `.setRenderer()` can set the layout in the custom middleware.
   *
   * @see {@link https://hono.dev/docs/api/context#render-setrenderer}
   *
   * @example
   * ```tsx
   * app.use('*', async (c, next) => {
   *   c.setRenderer((content) => {
   *     return c.html(
   *       <html>
   *         <body>
   *           <p>{content}</p>
   *         </body>
   *       </html>
   *     )
   *   })
   *   await next()
   * })
   * ```
   */
  setRenderer = (renderer) => {
    this.#renderer = renderer;
  };
  /**
   * `.header()` can set headers.
   *
   * @see {@link https://hono.dev/docs/api/context#header}
   *
   * @example
   * ```ts
   * app.get('/welcome', (c) => {
   *   // Set headers
   *   c.header('X-Message', 'Hello!')
   *   c.header('Content-Type', 'text/plain')
   *
   *   return c.body('Thank you for coming')
   * })
   * ```
   */
  header = (name, value, options) => {
    if (this.finalized) {
      this.#res = createResponseInstance(this.#res.body, this.#res);
    }
    const headers = this.#res ? this.#res.headers : this.#preparedHeaders ??= new Headers();
    if (value === void 0) {
      headers.delete(name);
    } else if (options?.append) {
      headers.append(name, value);
    } else {
      headers.set(name, value);
    }
  };
  status = (status) => {
    this.#status = status;
  };
  /**
   * `.set()` can set the value specified by the key.
   *
   * @see {@link https://hono.dev/docs/api/context#set-get}
   *
   * @example
   * ```ts
   * app.use('*', async (c, next) => {
   *   c.set('message', 'Hono is hot!!')
   *   await next()
   * })
   * ```
   */
  set = (key, value) => {
    this.#var ??= /* @__PURE__ */ new Map();
    this.#var.set(key, value);
  };
  /**
   * `.get()` can use the value specified by the key.
   *
   * @see {@link https://hono.dev/docs/api/context#set-get}
   *
   * @example
   * ```ts
   * app.get('/', (c) => {
   *   const message = c.get('message')
   *   return c.text(`The message is "${message}"`)
   * })
   * ```
   */
  get = (key) => {
    return this.#var ? this.#var.get(key) : void 0;
  };
  /**
   * `.var` can access the value of a variable.
   *
   * @see {@link https://hono.dev/docs/api/context#var}
   *
   * @example
   * ```ts
   * const result = c.var.client.oneMethod()
   * ```
   */
  // c.var.propName is a read-only
  get var() {
    if (!this.#var) {
      return {};
    }
    return Object.fromEntries(this.#var);
  }
  #newResponse(data, arg, headers) {
    const responseHeaders = this.#res ? new Headers(this.#res.headers) : this.#preparedHeaders ?? new Headers();
    if (typeof arg === "object" && "headers" in arg) {
      const argHeaders = arg.headers instanceof Headers ? arg.headers : new Headers(arg.headers);
      for (const [key, value] of argHeaders) {
        if (key.toLowerCase() === "set-cookie") {
          responseHeaders.append(key, value);
        } else {
          responseHeaders.set(key, value);
        }
      }
    }
    if (headers) {
      for (const [k, v] of Object.entries(headers)) {
        if (typeof v === "string") {
          responseHeaders.set(k, v);
        } else {
          responseHeaders.delete(k);
          for (const v2 of v) {
            responseHeaders.append(k, v2);
          }
        }
      }
    }
    const status = typeof arg === "number" ? arg : arg?.status ?? this.#status;
    return createResponseInstance(data, { status, headers: responseHeaders });
  }
  newResponse = (...args) => this.#newResponse(...args);
  /**
   * `.body()` can return the HTTP response.
   * You can set headers with `.header()` and set HTTP status code with `.status`.
   * This can also be set in `.text()`, `.json()` and so on.
   *
   * @see {@link https://hono.dev/docs/api/context#body}
   *
   * @example
   * ```ts
   * app.get('/welcome', (c) => {
   *   // Set headers
   *   c.header('X-Message', 'Hello!')
   *   c.header('Content-Type', 'text/plain')
   *   // Set HTTP status code
   *   c.status(201)
   *
   *   // Return the response body
   *   return c.body('Thank you for coming')
   * })
   * ```
   */
  body = (data, arg, headers) => this.#newResponse(data, arg, headers);
  #useFastPath() {
    return !this.#preparedHeaders && !this.#status && !this.finalized;
  }
  /**
   * `.text()` can render text as `Content-Type:text/plain`.
   *
   * @see {@link https://hono.dev/docs/api/context#text}
   *
   * @example
   * ```ts
   * app.get('/say', (c) => {
   *   return c.text('Hello!')
   * })
   * ```
   */
  text = (text, arg, headers) => {
    return this.#useFastPath() && !arg && !headers ? createResponseInstance(text) : this.#newResponse(
      text,
      arg,
      setDefaultContentType(TEXT_PLAIN, headers)
    );
  };
  /**
   * `.json()` can render JSON as `Content-Type:application/json`.
   *
   * @see {@link https://hono.dev/docs/api/context#json}
   *
   * @example
   * ```ts
   * app.get('/api', (c) => {
   *   return c.json({ message: 'Hello!' })
   * })
   * ```
   */
  json = (object, arg, headers) => {
    return this.#useFastPath() && !arg && !headers ? Response.json(object) : this.#newResponse(
      JSON.stringify(object),
      arg,
      setDefaultContentType("application/json", headers)
    );
  };
  html = (html, arg, headers) => {
    const res = /* @__PURE__ */ __name((html2) => this.#newResponse(html2, arg, setDefaultContentType("text/html; charset=UTF-8", headers)), "res");
    return typeof html === "object" ? resolveCallback(html, HtmlEscapedCallbackPhase.Stringify, false, {}).then(res) : res(html);
  };
  /**
   * `.redirect()` can Redirect, default status code is 302.
   *
   * @see {@link https://hono.dev/docs/api/context#redirect}
   *
   * @example
   * ```ts
   * app.get('/redirect', (c) => {
   *   return c.redirect('/')
   * })
   * app.get('/redirect-permanently', (c) => {
   *   return c.redirect('/', 301)
   * })
   * ```
   */
  redirect = (location, status) => {
    const locationString = String(location);
    this.header(
      "Location",
      // Multibyes should be encoded
      // eslint-disable-next-line no-control-regex
      !/[^\x00-\xFF]/.test(locationString) ? locationString : encodeURI(locationString)
    );
    return this.newResponse(null, status ?? 302);
  };
  /**
   * `.notFound()` can return the Not Found Response.
   *
   * @see {@link https://hono.dev/docs/api/context#notfound}
   *
   * @example
   * ```ts
   * app.get('/notfound', (c) => {
   *   return c.notFound()
   * })
   * ```
   */
  notFound = () => {
    this.#notFoundHandler ??= () => createResponseInstance();
    return this.#notFoundHandler(this);
  };
}, "Context");

// worker/node_modules/hono/dist/router.js
var METHOD_NAME_ALL = "ALL";
var METHOD_NAME_ALL_LOWERCASE = "all";
var METHODS = ["get", "post", "put", "delete", "options", "patch"];
var MESSAGE_MATCHER_IS_ALREADY_BUILT = "Can not add a route since the matcher is already built.";
var UnsupportedPathError = /* @__PURE__ */ __name(class extends Error {
}, "UnsupportedPathError");

// worker/node_modules/hono/dist/utils/constants.js
var COMPOSED_HANDLER = "__COMPOSED_HANDLER";

// worker/node_modules/hono/dist/hono-base.js
var notFoundHandler = /* @__PURE__ */ __name((c) => {
  return c.text("404 Not Found", 404);
}, "notFoundHandler");
var errorHandler = /* @__PURE__ */ __name((err, c) => {
  if ("getResponse" in err) {
    const res = err.getResponse();
    return c.newResponse(res.body, res);
  }
  console.error(err);
  return c.text("Internal Server Error", 500);
}, "errorHandler");
var Hono = /* @__PURE__ */ __name(class _Hono {
  get;
  post;
  put;
  delete;
  options;
  patch;
  all;
  on;
  use;
  /*
    This class is like an abstract class and does not have a router.
    To use it, inherit the class and implement router in the constructor.
  */
  router;
  getPath;
  // Cannot use `#` because it requires visibility at JavaScript runtime.
  _basePath = "/";
  #path = "/";
  routes = [];
  constructor(options = {}) {
    const allMethods = [...METHODS, METHOD_NAME_ALL_LOWERCASE];
    allMethods.forEach((method) => {
      this[method] = (args1, ...args) => {
        if (typeof args1 === "string") {
          this.#path = args1;
        } else {
          this.#addRoute(method, this.#path, args1);
        }
        args.forEach((handler) => {
          this.#addRoute(method, this.#path, handler);
        });
        return this;
      };
    });
    this.on = (method, path, ...handlers) => {
      for (const p of [path].flat()) {
        this.#path = p;
        for (const m of [method].flat()) {
          handlers.map((handler) => {
            this.#addRoute(m.toUpperCase(), this.#path, handler);
          });
        }
      }
      return this;
    };
    this.use = (arg1, ...handlers) => {
      if (typeof arg1 === "string") {
        this.#path = arg1;
      } else {
        this.#path = "*";
        handlers.unshift(arg1);
      }
      handlers.forEach((handler) => {
        this.#addRoute(METHOD_NAME_ALL, this.#path, handler);
      });
      return this;
    };
    const { strict, ...optionsWithoutStrict } = options;
    Object.assign(this, optionsWithoutStrict);
    this.getPath = strict ?? true ? options.getPath ?? getPath : getPathNoStrict;
  }
  #clone() {
    const clone = new _Hono({
      router: this.router,
      getPath: this.getPath
    });
    clone.errorHandler = this.errorHandler;
    clone.#notFoundHandler = this.#notFoundHandler;
    clone.routes = this.routes;
    return clone;
  }
  #notFoundHandler = notFoundHandler;
  // Cannot use `#` because it requires visibility at JavaScript runtime.
  errorHandler = errorHandler;
  /**
   * `.route()` allows grouping other Hono instance in routes.
   *
   * @see {@link https://hono.dev/docs/api/routing#grouping}
   *
   * @param {string} path - base Path
   * @param {Hono} app - other Hono instance
   * @returns {Hono} routed Hono instance
   *
   * @example
   * ```ts
   * const app = new Hono()
   * const app2 = new Hono()
   *
   * app2.get("/user", (c) => c.text("user"))
   * app.route("/api", app2) // GET /api/user
   * ```
   */
  route(path, app2) {
    const subApp = this.basePath(path);
    app2.routes.map((r) => {
      let handler;
      if (app2.errorHandler === errorHandler) {
        handler = r.handler;
      } else {
        handler = /* @__PURE__ */ __name(async (c, next) => (await compose([], app2.errorHandler)(c, () => r.handler(c, next))).res, "handler");
        handler[COMPOSED_HANDLER] = r.handler;
      }
      subApp.#addRoute(r.method, r.path, handler);
    });
    return this;
  }
  /**
   * `.basePath()` allows base paths to be specified.
   *
   * @see {@link https://hono.dev/docs/api/routing#base-path}
   *
   * @param {string} path - base Path
   * @returns {Hono} changed Hono instance
   *
   * @example
   * ```ts
   * const api = new Hono().basePath('/api')
   * ```
   */
  basePath(path) {
    const subApp = this.#clone();
    subApp._basePath = mergePath(this._basePath, path);
    return subApp;
  }
  /**
   * `.onError()` handles an error and returns a customized Response.
   *
   * @see {@link https://hono.dev/docs/api/hono#error-handling}
   *
   * @param {ErrorHandler} handler - request Handler for error
   * @returns {Hono} changed Hono instance
   *
   * @example
   * ```ts
   * app.onError((err, c) => {
   *   console.error(`${err}`)
   *   return c.text('Custom Error Message', 500)
   * })
   * ```
   */
  onError = (handler) => {
    this.errorHandler = handler;
    return this;
  };
  /**
   * `.notFound()` allows you to customize a Not Found Response.
   *
   * @see {@link https://hono.dev/docs/api/hono#not-found}
   *
   * @param {NotFoundHandler} handler - request handler for not-found
   * @returns {Hono} changed Hono instance
   *
   * @example
   * ```ts
   * app.notFound((c) => {
   *   return c.text('Custom 404 Message', 404)
   * })
   * ```
   */
  notFound = (handler) => {
    this.#notFoundHandler = handler;
    return this;
  };
  /**
   * `.mount()` allows you to mount applications built with other frameworks into your Hono application.
   *
   * @see {@link https://hono.dev/docs/api/hono#mount}
   *
   * @param {string} path - base Path
   * @param {Function} applicationHandler - other Request Handler
   * @param {MountOptions} [options] - options of `.mount()`
   * @returns {Hono} mounted Hono instance
   *
   * @example
   * ```ts
   * import { Router as IttyRouter } from 'itty-router'
   * import { Hono } from 'hono'
   * // Create itty-router application
   * const ittyRouter = IttyRouter()
   * // GET /itty-router/hello
   * ittyRouter.get('/hello', () => new Response('Hello from itty-router'))
   *
   * const app = new Hono()
   * app.mount('/itty-router', ittyRouter.handle)
   * ```
   *
   * @example
   * ```ts
   * const app = new Hono()
   * // Send the request to another application without modification.
   * app.mount('/app', anotherApp, {
   *   replaceRequest: (req) => req,
   * })
   * ```
   */
  mount(path, applicationHandler, options) {
    let replaceRequest;
    let optionHandler;
    if (options) {
      if (typeof options === "function") {
        optionHandler = options;
      } else {
        optionHandler = options.optionHandler;
        if (options.replaceRequest === false) {
          replaceRequest = /* @__PURE__ */ __name((request) => request, "replaceRequest");
        } else {
          replaceRequest = options.replaceRequest;
        }
      }
    }
    const getOptions = optionHandler ? (c) => {
      const options2 = optionHandler(c);
      return Array.isArray(options2) ? options2 : [options2];
    } : (c) => {
      let executionContext = void 0;
      try {
        executionContext = c.executionCtx;
      } catch {
      }
      return [c.env, executionContext];
    };
    replaceRequest ||= (() => {
      const mergedPath = mergePath(this._basePath, path);
      const pathPrefixLength = mergedPath === "/" ? 0 : mergedPath.length;
      return (request) => {
        const url = new URL(request.url);
        url.pathname = url.pathname.slice(pathPrefixLength) || "/";
        return new Request(url, request);
      };
    })();
    const handler = /* @__PURE__ */ __name(async (c, next) => {
      const res = await applicationHandler(replaceRequest(c.req.raw), ...getOptions(c));
      if (res) {
        return res;
      }
      await next();
    }, "handler");
    this.#addRoute(METHOD_NAME_ALL, mergePath(path, "*"), handler);
    return this;
  }
  #addRoute(method, path, handler) {
    method = method.toUpperCase();
    path = mergePath(this._basePath, path);
    const r = { basePath: this._basePath, path, method, handler };
    this.router.add(method, path, [handler, r]);
    this.routes.push(r);
  }
  #handleError(err, c) {
    if (err instanceof Error) {
      return this.errorHandler(err, c);
    }
    throw err;
  }
  #dispatch(request, executionCtx, env, method) {
    if (method === "HEAD") {
      return (async () => new Response(null, await this.#dispatch(request, executionCtx, env, "GET")))();
    }
    const path = this.getPath(request, { env });
    const matchResult = this.router.match(method, path);
    const c = new Context(request, {
      path,
      matchResult,
      env,
      executionCtx,
      notFoundHandler: this.#notFoundHandler
    });
    if (matchResult[0].length === 1) {
      let res;
      try {
        res = matchResult[0][0][0][0](c, async () => {
          c.res = await this.#notFoundHandler(c);
        });
      } catch (err) {
        return this.#handleError(err, c);
      }
      return res instanceof Promise ? res.then(
        (resolved) => resolved || (c.finalized ? c.res : this.#notFoundHandler(c))
      ).catch((err) => this.#handleError(err, c)) : res ?? this.#notFoundHandler(c);
    }
    const composed = compose(matchResult[0], this.errorHandler, this.#notFoundHandler);
    return (async () => {
      try {
        const context = await composed(c);
        if (!context.finalized) {
          throw new Error(
            "Context is not finalized. Did you forget to return a Response object or `await next()`?"
          );
        }
        return context.res;
      } catch (err) {
        return this.#handleError(err, c);
      }
    })();
  }
  /**
   * `.fetch()` will be entry point of your app.
   *
   * @see {@link https://hono.dev/docs/api/hono#fetch}
   *
   * @param {Request} request - request Object of request
   * @param {Env} Env - env Object
   * @param {ExecutionContext} - context of execution
   * @returns {Response | Promise<Response>} response of request
   *
   */
  fetch = (request, ...rest) => {
    return this.#dispatch(request, rest[1], rest[0], request.method);
  };
  /**
   * `.request()` is a useful method for testing.
   * You can pass a URL or pathname to send a GET request.
   * app will return a Response object.
   * ```ts
   * test('GET /hello is ok', async () => {
   *   const res = await app.request('/hello')
   *   expect(res.status).toBe(200)
   * })
   * ```
   * @see https://hono.dev/docs/api/hono#request
   */
  request = (input, requestInit, Env, executionCtx) => {
    if (input instanceof Request) {
      return this.fetch(requestInit ? new Request(input, requestInit) : input, Env, executionCtx);
    }
    input = input.toString();
    return this.fetch(
      new Request(
        /^https?:\/\//.test(input) ? input : `http://localhost${mergePath("/", input)}`,
        requestInit
      ),
      Env,
      executionCtx
    );
  };
  /**
   * `.fire()` automatically adds a global fetch event listener.
   * This can be useful for environments that adhere to the Service Worker API, such as non-ES module Cloudflare Workers.
   * @deprecated
   * Use `fire` from `hono/service-worker` instead.
   * ```ts
   * import { Hono } from 'hono'
   * import { fire } from 'hono/service-worker'
   *
   * const app = new Hono()
   * // ...
   * fire(app)
   * ```
   * @see https://hono.dev/docs/api/hono#fire
   * @see https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API
   * @see https://developers.cloudflare.com/workers/reference/migrate-to-module-workers/
   */
  fire = () => {
    addEventListener("fetch", (event) => {
      event.respondWith(this.#dispatch(event.request, event, void 0, event.request.method));
    });
  };
}, "_Hono");

// worker/node_modules/hono/dist/router/reg-exp-router/matcher.js
var emptyParam = [];
function match(method, path) {
  const matchers = this.buildAllMatchers();
  const match2 = /* @__PURE__ */ __name((method2, path2) => {
    const matcher = matchers[method2] || matchers[METHOD_NAME_ALL];
    const staticMatch = matcher[2][path2];
    if (staticMatch) {
      return staticMatch;
    }
    const match3 = path2.match(matcher[0]);
    if (!match3) {
      return [[], emptyParam];
    }
    const index = match3.indexOf("", 1);
    return [matcher[1][index], match3];
  }, "match2");
  this.match = match2;
  return match2(method, path);
}
__name(match, "match");

// worker/node_modules/hono/dist/router/reg-exp-router/node.js
var LABEL_REG_EXP_STR = "[^/]+";
var ONLY_WILDCARD_REG_EXP_STR = ".*";
var TAIL_WILDCARD_REG_EXP_STR = "(?:|/.*)";
var PATH_ERROR = /* @__PURE__ */ Symbol();
var regExpMetaChars = new Set(".\\+*[^]$()");
function compareKey(a, b) {
  if (a.length === 1) {
    return b.length === 1 ? a < b ? -1 : 1 : -1;
  }
  if (b.length === 1) {
    return 1;
  }
  if (a === ONLY_WILDCARD_REG_EXP_STR || a === TAIL_WILDCARD_REG_EXP_STR) {
    return 1;
  } else if (b === ONLY_WILDCARD_REG_EXP_STR || b === TAIL_WILDCARD_REG_EXP_STR) {
    return -1;
  }
  if (a === LABEL_REG_EXP_STR) {
    return 1;
  } else if (b === LABEL_REG_EXP_STR) {
    return -1;
  }
  return a.length === b.length ? a < b ? -1 : 1 : b.length - a.length;
}
__name(compareKey, "compareKey");
var Node = /* @__PURE__ */ __name(class _Node {
  #index;
  #varIndex;
  #children = /* @__PURE__ */ Object.create(null);
  insert(tokens, index, paramMap, context, pathErrorCheckOnly) {
    if (tokens.length === 0) {
      if (this.#index !== void 0) {
        throw PATH_ERROR;
      }
      if (pathErrorCheckOnly) {
        return;
      }
      this.#index = index;
      return;
    }
    const [token, ...restTokens] = tokens;
    const pattern = token === "*" ? restTokens.length === 0 ? ["", "", ONLY_WILDCARD_REG_EXP_STR] : ["", "", LABEL_REG_EXP_STR] : token === "/*" ? ["", "", TAIL_WILDCARD_REG_EXP_STR] : token.match(/^\:([^\{\}]+)(?:\{(.+)\})?$/);
    let node;
    if (pattern) {
      const name = pattern[1];
      let regexpStr = pattern[2] || LABEL_REG_EXP_STR;
      if (name && pattern[2]) {
        if (regexpStr === ".*") {
          throw PATH_ERROR;
        }
        regexpStr = regexpStr.replace(/^\((?!\?:)(?=[^)]+\)$)/, "(?:");
        if (/\((?!\?:)/.test(regexpStr)) {
          throw PATH_ERROR;
        }
      }
      node = this.#children[regexpStr];
      if (!node) {
        if (Object.keys(this.#children).some(
          (k) => k !== ONLY_WILDCARD_REG_EXP_STR && k !== TAIL_WILDCARD_REG_EXP_STR
        )) {
          throw PATH_ERROR;
        }
        if (pathErrorCheckOnly) {
          return;
        }
        node = this.#children[regexpStr] = new _Node();
        if (name !== "") {
          node.#varIndex = context.varIndex++;
        }
      }
      if (!pathErrorCheckOnly && name !== "") {
        paramMap.push([name, node.#varIndex]);
      }
    } else {
      node = this.#children[token];
      if (!node) {
        if (Object.keys(this.#children).some(
          (k) => k.length > 1 && k !== ONLY_WILDCARD_REG_EXP_STR && k !== TAIL_WILDCARD_REG_EXP_STR
        )) {
          throw PATH_ERROR;
        }
        if (pathErrorCheckOnly) {
          return;
        }
        node = this.#children[token] = new _Node();
      }
    }
    node.insert(restTokens, index, paramMap, context, pathErrorCheckOnly);
  }
  buildRegExpStr() {
    const childKeys = Object.keys(this.#children).sort(compareKey);
    const strList = childKeys.map((k) => {
      const c = this.#children[k];
      return (typeof c.#varIndex === "number" ? `(${k})@${c.#varIndex}` : regExpMetaChars.has(k) ? `\\${k}` : k) + c.buildRegExpStr();
    });
    if (typeof this.#index === "number") {
      strList.unshift(`#${this.#index}`);
    }
    if (strList.length === 0) {
      return "";
    }
    if (strList.length === 1) {
      return strList[0];
    }
    return "(?:" + strList.join("|") + ")";
  }
}, "_Node");

// worker/node_modules/hono/dist/router/reg-exp-router/trie.js
var Trie = /* @__PURE__ */ __name(class {
  #context = { varIndex: 0 };
  #root = new Node();
  insert(path, index, pathErrorCheckOnly) {
    const paramAssoc = [];
    const groups = [];
    for (let i = 0; ; ) {
      let replaced = false;
      path = path.replace(/\{[^}]+\}/g, (m) => {
        const mark = `@\\${i}`;
        groups[i] = [mark, m];
        i++;
        replaced = true;
        return mark;
      });
      if (!replaced) {
        break;
      }
    }
    const tokens = path.match(/(?::[^\/]+)|(?:\/\*$)|./g) || [];
    for (let i = groups.length - 1; i >= 0; i--) {
      const [mark] = groups[i];
      for (let j = tokens.length - 1; j >= 0; j--) {
        if (tokens[j].indexOf(mark) !== -1) {
          tokens[j] = tokens[j].replace(mark, groups[i][1]);
          break;
        }
      }
    }
    this.#root.insert(tokens, index, paramAssoc, this.#context, pathErrorCheckOnly);
    return paramAssoc;
  }
  buildRegExp() {
    let regexp = this.#root.buildRegExpStr();
    if (regexp === "") {
      return [/^$/, [], []];
    }
    let captureIndex = 0;
    const indexReplacementMap = [];
    const paramReplacementMap = [];
    regexp = regexp.replace(/#(\d+)|@(\d+)|\.\*\$/g, (_, handlerIndex, paramIndex) => {
      if (handlerIndex !== void 0) {
        indexReplacementMap[++captureIndex] = Number(handlerIndex);
        return "$()";
      }
      if (paramIndex !== void 0) {
        paramReplacementMap[Number(paramIndex)] = ++captureIndex;
        return "";
      }
      return "";
    });
    return [new RegExp(`^${regexp}`), indexReplacementMap, paramReplacementMap];
  }
}, "Trie");

// worker/node_modules/hono/dist/router/reg-exp-router/router.js
var nullMatcher = [/^$/, [], /* @__PURE__ */ Object.create(null)];
var wildcardRegExpCache = /* @__PURE__ */ Object.create(null);
function buildWildcardRegExp(path) {
  return wildcardRegExpCache[path] ??= new RegExp(
    path === "*" ? "" : `^${path.replace(
      /\/\*$|([.\\+*[^\]$()])/g,
      (_, metaChar) => metaChar ? `\\${metaChar}` : "(?:|/.*)"
    )}$`
  );
}
__name(buildWildcardRegExp, "buildWildcardRegExp");
function clearWildcardRegExpCache() {
  wildcardRegExpCache = /* @__PURE__ */ Object.create(null);
}
__name(clearWildcardRegExpCache, "clearWildcardRegExpCache");
function buildMatcherFromPreprocessedRoutes(routes) {
  const trie = new Trie();
  const handlerData = [];
  if (routes.length === 0) {
    return nullMatcher;
  }
  const routesWithStaticPathFlag = routes.map(
    (route) => [!/\*|\/:/.test(route[0]), ...route]
  ).sort(
    ([isStaticA, pathA], [isStaticB, pathB]) => isStaticA ? 1 : isStaticB ? -1 : pathA.length - pathB.length
  );
  const staticMap = /* @__PURE__ */ Object.create(null);
  for (let i = 0, j = -1, len = routesWithStaticPathFlag.length; i < len; i++) {
    const [pathErrorCheckOnly, path, handlers] = routesWithStaticPathFlag[i];
    if (pathErrorCheckOnly) {
      staticMap[path] = [handlers.map(([h]) => [h, /* @__PURE__ */ Object.create(null)]), emptyParam];
    } else {
      j++;
    }
    let paramAssoc;
    try {
      paramAssoc = trie.insert(path, j, pathErrorCheckOnly);
    } catch (e) {
      throw e === PATH_ERROR ? new UnsupportedPathError(path) : e;
    }
    if (pathErrorCheckOnly) {
      continue;
    }
    handlerData[j] = handlers.map(([h, paramCount]) => {
      const paramIndexMap = /* @__PURE__ */ Object.create(null);
      paramCount -= 1;
      for (; paramCount >= 0; paramCount--) {
        const [key, value] = paramAssoc[paramCount];
        paramIndexMap[key] = value;
      }
      return [h, paramIndexMap];
    });
  }
  const [regexp, indexReplacementMap, paramReplacementMap] = trie.buildRegExp();
  for (let i = 0, len = handlerData.length; i < len; i++) {
    for (let j = 0, len2 = handlerData[i].length; j < len2; j++) {
      const map = handlerData[i][j]?.[1];
      if (!map) {
        continue;
      }
      const keys = Object.keys(map);
      for (let k = 0, len3 = keys.length; k < len3; k++) {
        map[keys[k]] = paramReplacementMap[map[keys[k]]];
      }
    }
  }
  const handlerMap = [];
  for (const i in indexReplacementMap) {
    handlerMap[i] = handlerData[indexReplacementMap[i]];
  }
  return [regexp, handlerMap, staticMap];
}
__name(buildMatcherFromPreprocessedRoutes, "buildMatcherFromPreprocessedRoutes");
function findMiddleware(middleware, path) {
  if (!middleware) {
    return void 0;
  }
  for (const k of Object.keys(middleware).sort((a, b) => b.length - a.length)) {
    if (buildWildcardRegExp(k).test(path)) {
      return [...middleware[k]];
    }
  }
  return void 0;
}
__name(findMiddleware, "findMiddleware");
var RegExpRouter = /* @__PURE__ */ __name(class {
  name = "RegExpRouter";
  #middleware;
  #routes;
  constructor() {
    this.#middleware = { [METHOD_NAME_ALL]: /* @__PURE__ */ Object.create(null) };
    this.#routes = { [METHOD_NAME_ALL]: /* @__PURE__ */ Object.create(null) };
  }
  add(method, path, handler) {
    const middleware = this.#middleware;
    const routes = this.#routes;
    if (!middleware || !routes) {
      throw new Error(MESSAGE_MATCHER_IS_ALREADY_BUILT);
    }
    if (!middleware[method]) {
      ;
      [middleware, routes].forEach((handlerMap) => {
        handlerMap[method] = /* @__PURE__ */ Object.create(null);
        Object.keys(handlerMap[METHOD_NAME_ALL]).forEach((p) => {
          handlerMap[method][p] = [...handlerMap[METHOD_NAME_ALL][p]];
        });
      });
    }
    if (path === "/*") {
      path = "*";
    }
    const paramCount = (path.match(/\/:/g) || []).length;
    if (/\*$/.test(path)) {
      const re = buildWildcardRegExp(path);
      if (method === METHOD_NAME_ALL) {
        Object.keys(middleware).forEach((m) => {
          middleware[m][path] ||= findMiddleware(middleware[m], path) || findMiddleware(middleware[METHOD_NAME_ALL], path) || [];
        });
      } else {
        middleware[method][path] ||= findMiddleware(middleware[method], path) || findMiddleware(middleware[METHOD_NAME_ALL], path) || [];
      }
      Object.keys(middleware).forEach((m) => {
        if (method === METHOD_NAME_ALL || method === m) {
          Object.keys(middleware[m]).forEach((p) => {
            re.test(p) && middleware[m][p].push([handler, paramCount]);
          });
        }
      });
      Object.keys(routes).forEach((m) => {
        if (method === METHOD_NAME_ALL || method === m) {
          Object.keys(routes[m]).forEach(
            (p) => re.test(p) && routes[m][p].push([handler, paramCount])
          );
        }
      });
      return;
    }
    const paths = checkOptionalParameter(path) || [path];
    for (let i = 0, len = paths.length; i < len; i++) {
      const path2 = paths[i];
      Object.keys(routes).forEach((m) => {
        if (method === METHOD_NAME_ALL || method === m) {
          routes[m][path2] ||= [
            ...findMiddleware(middleware[m], path2) || findMiddleware(middleware[METHOD_NAME_ALL], path2) || []
          ];
          routes[m][path2].push([handler, paramCount - len + i + 1]);
        }
      });
    }
  }
  match = match;
  buildAllMatchers() {
    const matchers = /* @__PURE__ */ Object.create(null);
    Object.keys(this.#routes).concat(Object.keys(this.#middleware)).forEach((method) => {
      matchers[method] ||= this.#buildMatcher(method);
    });
    this.#middleware = this.#routes = void 0;
    clearWildcardRegExpCache();
    return matchers;
  }
  #buildMatcher(method) {
    const routes = [];
    let hasOwnRoute = method === METHOD_NAME_ALL;
    [this.#middleware, this.#routes].forEach((r) => {
      const ownRoute = r[method] ? Object.keys(r[method]).map((path) => [path, r[method][path]]) : [];
      if (ownRoute.length !== 0) {
        hasOwnRoute ||= true;
        routes.push(...ownRoute);
      } else if (method !== METHOD_NAME_ALL) {
        routes.push(
          ...Object.keys(r[METHOD_NAME_ALL]).map((path) => [path, r[METHOD_NAME_ALL][path]])
        );
      }
    });
    if (!hasOwnRoute) {
      return null;
    } else {
      return buildMatcherFromPreprocessedRoutes(routes);
    }
  }
}, "RegExpRouter");

// worker/node_modules/hono/dist/router/smart-router/router.js
var SmartRouter = /* @__PURE__ */ __name(class {
  name = "SmartRouter";
  #routers = [];
  #routes = [];
  constructor(init) {
    this.#routers = init.routers;
  }
  add(method, path, handler) {
    if (!this.#routes) {
      throw new Error(MESSAGE_MATCHER_IS_ALREADY_BUILT);
    }
    this.#routes.push([method, path, handler]);
  }
  match(method, path) {
    if (!this.#routes) {
      throw new Error("Fatal error");
    }
    const routers = this.#routers;
    const routes = this.#routes;
    const len = routers.length;
    let i = 0;
    let res;
    for (; i < len; i++) {
      const router = routers[i];
      try {
        for (let i2 = 0, len2 = routes.length; i2 < len2; i2++) {
          router.add(...routes[i2]);
        }
        res = router.match(method, path);
      } catch (e) {
        if (e instanceof UnsupportedPathError) {
          continue;
        }
        throw e;
      }
      this.match = router.match.bind(router);
      this.#routers = [router];
      this.#routes = void 0;
      break;
    }
    if (i === len) {
      throw new Error("Fatal error");
    }
    this.name = `SmartRouter + ${this.activeRouter.name}`;
    return res;
  }
  get activeRouter() {
    if (this.#routes || this.#routers.length !== 1) {
      throw new Error("No active router has been determined yet.");
    }
    return this.#routers[0];
  }
}, "SmartRouter");

// worker/node_modules/hono/dist/router/trie-router/node.js
var emptyParams = /* @__PURE__ */ Object.create(null);
var hasChildren = /* @__PURE__ */ __name((children) => {
  for (const _ in children) {
    return true;
  }
  return false;
}, "hasChildren");
var Node2 = /* @__PURE__ */ __name(class _Node2 {
  #methods;
  #children;
  #patterns;
  #order = 0;
  #params = emptyParams;
  constructor(method, handler, children) {
    this.#children = children || /* @__PURE__ */ Object.create(null);
    this.#methods = [];
    if (method && handler) {
      const m = /* @__PURE__ */ Object.create(null);
      m[method] = { handler, possibleKeys: [], score: 0 };
      this.#methods = [m];
    }
    this.#patterns = [];
  }
  insert(method, path, handler) {
    this.#order = ++this.#order;
    let curNode = this;
    const parts = splitRoutingPath(path);
    const possibleKeys = [];
    for (let i = 0, len = parts.length; i < len; i++) {
      const p = parts[i];
      const nextP = parts[i + 1];
      const pattern = getPattern(p, nextP);
      const key = Array.isArray(pattern) ? pattern[0] : p;
      if (key in curNode.#children) {
        curNode = curNode.#children[key];
        if (pattern) {
          possibleKeys.push(pattern[1]);
        }
        continue;
      }
      curNode.#children[key] = new _Node2();
      if (pattern) {
        curNode.#patterns.push(pattern);
        possibleKeys.push(pattern[1]);
      }
      curNode = curNode.#children[key];
    }
    curNode.#methods.push({
      [method]: {
        handler,
        possibleKeys: possibleKeys.filter((v, i, a) => a.indexOf(v) === i),
        score: this.#order
      }
    });
    return curNode;
  }
  #pushHandlerSets(handlerSets, node, method, nodeParams, params) {
    for (let i = 0, len = node.#methods.length; i < len; i++) {
      const m = node.#methods[i];
      const handlerSet = m[method] || m[METHOD_NAME_ALL];
      const processedSet = {};
      if (handlerSet !== void 0) {
        handlerSet.params = /* @__PURE__ */ Object.create(null);
        handlerSets.push(handlerSet);
        if (nodeParams !== emptyParams || params && params !== emptyParams) {
          for (let i2 = 0, len2 = handlerSet.possibleKeys.length; i2 < len2; i2++) {
            const key = handlerSet.possibleKeys[i2];
            const processed = processedSet[handlerSet.score];
            handlerSet.params[key] = params?.[key] && !processed ? params[key] : nodeParams[key] ?? params?.[key];
            processedSet[handlerSet.score] = true;
          }
        }
      }
    }
  }
  search(method, path) {
    const handlerSets = [];
    this.#params = emptyParams;
    const curNode = this;
    let curNodes = [curNode];
    const parts = splitPath(path);
    const curNodesQueue = [];
    const len = parts.length;
    let partOffsets = null;
    for (let i = 0; i < len; i++) {
      const part = parts[i];
      const isLast = i === len - 1;
      const tempNodes = [];
      for (let j = 0, len2 = curNodes.length; j < len2; j++) {
        const node = curNodes[j];
        const nextNode = node.#children[part];
        if (nextNode) {
          nextNode.#params = node.#params;
          if (isLast) {
            if (nextNode.#children["*"]) {
              this.#pushHandlerSets(handlerSets, nextNode.#children["*"], method, node.#params);
            }
            this.#pushHandlerSets(handlerSets, nextNode, method, node.#params);
          } else {
            tempNodes.push(nextNode);
          }
        }
        for (let k = 0, len3 = node.#patterns.length; k < len3; k++) {
          const pattern = node.#patterns[k];
          const params = node.#params === emptyParams ? {} : { ...node.#params };
          if (pattern === "*") {
            const astNode = node.#children["*"];
            if (astNode) {
              this.#pushHandlerSets(handlerSets, astNode, method, node.#params);
              astNode.#params = params;
              tempNodes.push(astNode);
            }
            continue;
          }
          const [key, name, matcher] = pattern;
          if (!part && !(matcher instanceof RegExp)) {
            continue;
          }
          const child = node.#children[key];
          if (matcher instanceof RegExp) {
            if (partOffsets === null) {
              partOffsets = new Array(len);
              let offset = path[0] === "/" ? 1 : 0;
              for (let p = 0; p < len; p++) {
                partOffsets[p] = offset;
                offset += parts[p].length + 1;
              }
            }
            const restPathString = path.substring(partOffsets[i]);
            const m = matcher.exec(restPathString);
            if (m) {
              params[name] = m[0];
              this.#pushHandlerSets(handlerSets, child, method, node.#params, params);
              if (hasChildren(child.#children)) {
                child.#params = params;
                const componentCount = m[0].match(/\//)?.length ?? 0;
                const targetCurNodes = curNodesQueue[componentCount] ||= [];
                targetCurNodes.push(child);
              }
              continue;
            }
          }
          if (matcher === true || matcher.test(part)) {
            params[name] = part;
            if (isLast) {
              this.#pushHandlerSets(handlerSets, child, method, params, node.#params);
              if (child.#children["*"]) {
                this.#pushHandlerSets(
                  handlerSets,
                  child.#children["*"],
                  method,
                  params,
                  node.#params
                );
              }
            } else {
              child.#params = params;
              tempNodes.push(child);
            }
          }
        }
      }
      const shifted = curNodesQueue.shift();
      curNodes = shifted ? tempNodes.concat(shifted) : tempNodes;
    }
    if (handlerSets.length > 1) {
      handlerSets.sort((a, b) => {
        return a.score - b.score;
      });
    }
    return [handlerSets.map(({ handler, params }) => [handler, params])];
  }
}, "_Node");

// worker/node_modules/hono/dist/router/trie-router/router.js
var TrieRouter = /* @__PURE__ */ __name(class {
  name = "TrieRouter";
  #node;
  constructor() {
    this.#node = new Node2();
  }
  add(method, path, handler) {
    const results = checkOptionalParameter(path);
    if (results) {
      for (let i = 0, len = results.length; i < len; i++) {
        this.#node.insert(method, results[i], handler);
      }
      return;
    }
    this.#node.insert(method, path, handler);
  }
  match(method, path) {
    return this.#node.search(method, path);
  }
}, "TrieRouter");

// worker/node_modules/hono/dist/hono.js
var Hono2 = /* @__PURE__ */ __name(class extends Hono {
  /**
   * Creates an instance of the Hono class.
   *
   * @param options - Optional configuration options for the Hono instance.
   */
  constructor(options = {}) {
    super(options);
    this.router = options.router ?? new SmartRouter({
      routers: [new RegExpRouter(), new TrieRouter()]
    });
  }
}, "Hono");

// worker/node_modules/hono/dist/utils/cookie.js
var validCookieNameRegEx = /^[\w!#$%&'*.^`|~+-]+$/;
var validCookieValueRegEx = /^[ !#-:<-[\]-~]*$/;
var parse = /* @__PURE__ */ __name((cookie, name) => {
  if (name && cookie.indexOf(name) === -1) {
    return {};
  }
  const pairs = cookie.trim().split(";");
  const parsedCookie = {};
  for (let pairStr of pairs) {
    pairStr = pairStr.trim();
    const valueStartPos = pairStr.indexOf("=");
    if (valueStartPos === -1) {
      continue;
    }
    const cookieName = pairStr.substring(0, valueStartPos).trim();
    if (name && name !== cookieName || !validCookieNameRegEx.test(cookieName)) {
      continue;
    }
    let cookieValue = pairStr.substring(valueStartPos + 1).trim();
    if (cookieValue.startsWith('"') && cookieValue.endsWith('"')) {
      cookieValue = cookieValue.slice(1, -1);
    }
    if (validCookieValueRegEx.test(cookieValue)) {
      parsedCookie[cookieName] = cookieValue.indexOf("%") !== -1 ? tryDecode(cookieValue, decodeURIComponent_) : cookieValue;
      if (name) {
        break;
      }
    }
  }
  return parsedCookie;
}, "parse");
var _serialize = /* @__PURE__ */ __name((name, value, opt = {}) => {
  let cookie = `${name}=${value}`;
  if (name.startsWith("__Secure-") && !opt.secure) {
    throw new Error("__Secure- Cookie must have Secure attributes");
  }
  if (name.startsWith("__Host-")) {
    if (!opt.secure) {
      throw new Error("__Host- Cookie must have Secure attributes");
    }
    if (opt.path !== "/") {
      throw new Error('__Host- Cookie must have Path attributes with "/"');
    }
    if (opt.domain) {
      throw new Error("__Host- Cookie must not have Domain attributes");
    }
  }
  if (opt && typeof opt.maxAge === "number" && opt.maxAge >= 0) {
    if (opt.maxAge > 3456e4) {
      throw new Error(
        "Cookies Max-Age SHOULD NOT be greater than 400 days (34560000 seconds) in duration."
      );
    }
    cookie += `; Max-Age=${opt.maxAge | 0}`;
  }
  if (opt.domain && opt.prefix !== "host") {
    cookie += `; Domain=${opt.domain}`;
  }
  if (opt.path) {
    cookie += `; Path=${opt.path}`;
  }
  if (opt.expires) {
    if (opt.expires.getTime() - Date.now() > 3456e7) {
      throw new Error(
        "Cookies Expires SHOULD NOT be greater than 400 days (34560000 seconds) in the future."
      );
    }
    cookie += `; Expires=${opt.expires.toUTCString()}`;
  }
  if (opt.httpOnly) {
    cookie += "; HttpOnly";
  }
  if (opt.secure) {
    cookie += "; Secure";
  }
  if (opt.sameSite) {
    cookie += `; SameSite=${opt.sameSite.charAt(0).toUpperCase() + opt.sameSite.slice(1)}`;
  }
  if (opt.priority) {
    cookie += `; Priority=${opt.priority.charAt(0).toUpperCase() + opt.priority.slice(1)}`;
  }
  if (opt.partitioned) {
    if (!opt.secure) {
      throw new Error("Partitioned Cookie must have Secure attributes");
    }
    cookie += "; Partitioned";
  }
  return cookie;
}, "_serialize");
var serialize = /* @__PURE__ */ __name((name, value, opt) => {
  value = encodeURIComponent(value);
  return _serialize(name, value, opt);
}, "serialize");

// worker/node_modules/hono/dist/helper/cookie/index.js
var getCookie = /* @__PURE__ */ __name((c, key, prefix) => {
  const cookie = c.req.raw.headers.get("Cookie");
  if (typeof key === "string") {
    if (!cookie) {
      return void 0;
    }
    let finalKey = key;
    if (prefix === "secure") {
      finalKey = "__Secure-" + key;
    } else if (prefix === "host") {
      finalKey = "__Host-" + key;
    }
    const obj2 = parse(cookie, finalKey);
    return obj2[finalKey];
  }
  if (!cookie) {
    return {};
  }
  const obj = parse(cookie);
  return obj;
}, "getCookie");
var generateCookie = /* @__PURE__ */ __name((name, value, opt) => {
  let cookie;
  if (opt?.prefix === "secure") {
    cookie = serialize("__Secure-" + name, value, { path: "/", ...opt, secure: true });
  } else if (opt?.prefix === "host") {
    cookie = serialize("__Host-" + name, value, {
      ...opt,
      path: "/",
      secure: true,
      domain: void 0
    });
  } else {
    cookie = serialize(name, value, { path: "/", ...opt });
  }
  return cookie;
}, "generateCookie");
var setCookie = /* @__PURE__ */ __name((c, name, value, opt) => {
  const cookie = generateCookie(name, value, opt);
  c.header("Set-Cookie", cookie, { append: true });
}, "setCookie");
var deleteCookie = /* @__PURE__ */ __name((c, name, opt) => {
  const deletedCookie = getCookie(c, name, opt?.prefix);
  setCookie(c, name, "", { ...opt, maxAge: 0 });
  return deletedCookie;
}, "deleteCookie");

// worker/node_modules/hono/dist/middleware/cors/index.js
var cors = /* @__PURE__ */ __name((options) => {
  const defaults = {
    origin: "*",
    allowMethods: ["GET", "HEAD", "PUT", "POST", "DELETE", "PATCH"],
    allowHeaders: [],
    exposeHeaders: []
  };
  const opts = {
    ...defaults,
    ...options
  };
  const findAllowOrigin = ((optsOrigin) => {
    if (typeof optsOrigin === "string") {
      if (optsOrigin === "*") {
        return () => optsOrigin;
      } else {
        return (origin) => optsOrigin === origin ? origin : null;
      }
    } else if (typeof optsOrigin === "function") {
      return optsOrigin;
    } else {
      return (origin) => optsOrigin.includes(origin) ? origin : null;
    }
  })(opts.origin);
  const findAllowMethods = ((optsAllowMethods) => {
    if (typeof optsAllowMethods === "function") {
      return optsAllowMethods;
    } else if (Array.isArray(optsAllowMethods)) {
      return () => optsAllowMethods;
    } else {
      return () => [];
    }
  })(opts.allowMethods);
  return /* @__PURE__ */ __name(async function cors2(c, next) {
    function set(key, value) {
      c.res.headers.set(key, value);
    }
    __name(set, "set");
    const allowOrigin = await findAllowOrigin(c.req.header("origin") || "", c);
    if (allowOrigin) {
      set("Access-Control-Allow-Origin", allowOrigin);
    }
    if (opts.credentials) {
      set("Access-Control-Allow-Credentials", "true");
    }
    if (opts.exposeHeaders?.length) {
      set("Access-Control-Expose-Headers", opts.exposeHeaders.join(","));
    }
    if (c.req.method === "OPTIONS") {
      if (opts.origin !== "*") {
        set("Vary", "Origin");
      }
      if (opts.maxAge != null) {
        set("Access-Control-Max-Age", opts.maxAge.toString());
      }
      const allowMethods = await findAllowMethods(c.req.header("origin") || "", c);
      if (allowMethods.length) {
        set("Access-Control-Allow-Methods", allowMethods.join(","));
      }
      let headers = opts.allowHeaders;
      if (!headers?.length) {
        const requestHeaders = c.req.header("Access-Control-Request-Headers");
        if (requestHeaders) {
          headers = requestHeaders.split(/\s*,\s*/);
        }
      }
      if (headers?.length) {
        set("Access-Control-Allow-Headers", headers.join(","));
        c.res.headers.append("Vary", "Access-Control-Request-Headers");
      }
      c.res.headers.delete("Content-Length");
      c.res.headers.delete("Content-Type");
      return new Response(null, {
        headers: c.res.headers,
        status: 204,
        statusText: "No Content"
      });
    }
    await next();
    if (opts.origin !== "*") {
      c.header("Vary", "Origin", { append: true });
    }
  }, "cors2");
}, "cors");

// worker/node_modules/hono/dist/utils/color.js
function getColorEnabled() {
  const { process, Deno } = globalThis;
  const isNoColor = typeof Deno?.noColor === "boolean" ? Deno.noColor : process !== void 0 ? (
    // eslint-disable-next-line no-unsafe-optional-chaining
    "NO_COLOR" in process?.env
  ) : false;
  return !isNoColor;
}
__name(getColorEnabled, "getColorEnabled");
async function getColorEnabledAsync() {
  const { navigator } = globalThis;
  const cfWorkers = "cloudflare:workers";
  const isNoColor = navigator !== void 0 && navigator.userAgent === "Cloudflare-Workers" ? await (async () => {
    try {
      return "NO_COLOR" in ((await import(cfWorkers)).env ?? {});
    } catch {
      return false;
    }
  })() : !getColorEnabled();
  return !isNoColor;
}
__name(getColorEnabledAsync, "getColorEnabledAsync");

// worker/node_modules/hono/dist/middleware/logger/index.js
var humanize = /* @__PURE__ */ __name((times) => {
  const [delimiter, separator] = [",", "."];
  const orderTimes = times.map((v) => v.replace(/(\d)(?=(\d\d\d)+(?!\d))/g, "$1" + delimiter));
  return orderTimes.join(separator);
}, "humanize");
var time = /* @__PURE__ */ __name((start) => {
  const delta = Date.now() - start;
  return humanize([delta < 1e3 ? delta + "ms" : Math.round(delta / 1e3) + "s"]);
}, "time");
var colorStatus = /* @__PURE__ */ __name(async (status) => {
  const colorEnabled = await getColorEnabledAsync();
  if (colorEnabled) {
    switch (status / 100 | 0) {
      case 5:
        return `\x1B[31m${status}\x1B[0m`;
      case 4:
        return `\x1B[33m${status}\x1B[0m`;
      case 3:
        return `\x1B[36m${status}\x1B[0m`;
      case 2:
        return `\x1B[32m${status}\x1B[0m`;
    }
  }
  return `${status}`;
}, "colorStatus");
async function log(fn, prefix, method, path, status = 0, elapsed) {
  const out = prefix === "<--" ? `${prefix} ${method} ${path}` : `${prefix} ${method} ${path} ${await colorStatus(status)} ${elapsed}`;
  fn(out);
}
__name(log, "log");
var logger = /* @__PURE__ */ __name((fn = console.log) => {
  return /* @__PURE__ */ __name(async function logger2(c, next) {
    const { method, url } = c.req;
    const path = url.slice(url.indexOf("/", 8));
    await log(fn, "<--", method, path);
    const start = Date.now();
    await next();
    await log(fn, "-->", method, path, c.res.status, time(start));
  }, "logger2");
}, "logger");

// worker/node_modules/hono/dist/middleware/powered-by/index.js
var poweredBy = /* @__PURE__ */ __name((options) => {
  return /* @__PURE__ */ __name(async function poweredBy2(c, next) {
    await next();
    c.res.headers.set("X-Powered-By", options?.serverName ?? "Hono");
  }, "poweredBy2");
}, "poweredBy");

// worker/src/db/runtimeSchema.ts
async function runSql(db, sql) {
  await db.prepare(sql).run();
}
__name(runSql, "runSql");
async function addColumn(db, table, columnDef) {
  try {
    await runSql(db, `ALTER TABLE ${table} ADD COLUMN ${columnDef}`);
  } catch {
  }
}
__name(addColumn, "addColumn");
async function ensurePatternWorkbenchTable(db) {
  await runSql(db, `
    CREATE TABLE IF NOT EXISTS pattern_workbench_patterns (
      id TEXT PRIMARY KEY,
      course_id TEXT NOT NULL,
      name TEXT NOT NULL,
      description TEXT NOT NULL,
      canonical_form_latex TEXT NOT NULL,
      identification_signal TEXT NOT NULL,
      frequency TEXT NOT NULL,
      strategy_json TEXT NOT NULL,
      exam_references_json TEXT NOT NULL,
      related_techniques_json TEXT NOT NULL,
      workbench_json TEXT,
      variant_drills_json TEXT,
      source_meta_json TEXT NOT NULL,
      tutor_json TEXT,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);
  await addColumn(db, "pattern_workbench_patterns", "workbench_json TEXT");
  await addColumn(db, "pattern_workbench_patterns", "variant_drills_json TEXT");
  await runSql(db, "CREATE INDEX IF NOT EXISTS idx_pattern_workbench_course ON pattern_workbench_patterns(course_id)");
}
__name(ensurePatternWorkbenchTable, "ensurePatternWorkbenchTable");
async function ensurePasswordResetTokensTable(db) {
  await runSql(db, `
    CREATE TABLE IF NOT EXISTS password_reset_tokens (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      token_hash TEXT UNIQUE NOT NULL,
      expires_at INTEGER NOT NULL,
      used INTEGER DEFAULT 0,
      created_at INTEGER NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )
  `);
  await runSql(db, "CREATE INDEX IF NOT EXISTS idx_password_reset_token_hash ON password_reset_tokens(token_hash)");
  await runSql(db, "CREATE INDEX IF NOT EXISTS idx_password_reset_user ON password_reset_tokens(user_id, created_at)");
}
__name(ensurePasswordResetTokensTable, "ensurePasswordResetTokensTable");
async function ensurePasswordChangeCodesTable(db) {
  await runSql(db, `
    CREATE TABLE IF NOT EXISTS password_change_codes (
      user_id TEXT PRIMARY KEY,
      code TEXT NOT NULL,
      expires_at INTEGER NOT NULL,
      created_at INTEGER NOT NULL,
      used INTEGER DEFAULT 0,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )
  `);
  await runSql(db, "CREATE INDEX IF NOT EXISTS idx_password_change_codes_created_at ON password_change_codes(created_at)");
}
__name(ensurePasswordChangeCodesTable, "ensurePasswordChangeCodesTable");
async function ensureSignupVerificationTable(db) {
  await runSql(db, `
    CREATE TABLE IF NOT EXISTS signup_verification_codes (
      email TEXT PRIMARY KEY,
      code TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      name TEXT,
      expires_at INTEGER NOT NULL,
      created_at INTEGER NOT NULL,
      used INTEGER DEFAULT 0
    )
  `);
  await runSql(db, "CREATE INDEX IF NOT EXISTS idx_signup_verification_created_at ON signup_verification_codes(created_at)");
}
__name(ensureSignupVerificationTable, "ensureSignupVerificationTable");
async function ensureLoginRateLimitTable(db) {
  await runSql(db, `
    CREATE TABLE IF NOT EXISTS login_rate_limits (
      key TEXT PRIMARY KEY,
      attempts INTEGER NOT NULL DEFAULT 0,
      window_start INTEGER NOT NULL,
      blocked_until INTEGER NOT NULL DEFAULT 0,
      updated_at INTEGER NOT NULL
    )
  `);
  await runSql(db, "CREATE INDEX IF NOT EXISTS idx_login_rate_limits_blocked_until ON login_rate_limits(blocked_until)");
}
__name(ensureLoginRateLimitTable, "ensureLoginRateLimitTable");
async function ensureTechniqueMasteryTable(db) {
  await runSql(db, `
    CREATE TABLE IF NOT EXISTS user_technique_mastery (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id TEXT NOT NULL,
      technique_id TEXT NOT NULL,
      technique_name TEXT NOT NULL,
      mastery_status INTEGER DEFAULT 0,
      recognition_score INTEGER DEFAULT 0,
      algorithm_score INTEGER DEFAULT 0,
      practice_accuracy INTEGER DEFAULT 0,
      overall_score INTEGER DEFAULT 0,
      time_spent_minutes INTEGER DEFAULT 0,
      completed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(user_id, technique_id)
    )
  `);
  await runSql(db, "CREATE INDEX IF NOT EXISTS idx_user_technique_mastery_user ON user_technique_mastery(user_id, completed_at DESC)");
}
__name(ensureTechniqueMasteryTable, "ensureTechniqueMasteryTable");
async function ensureUserMidtermsTable(db) {
  await runSql(db, `
    CREATE TABLE IF NOT EXISTS user_midterms (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      course_id TEXT NOT NULL,
      name TEXT,
      template_type TEXT,
      config_json TEXT,
      question_ids TEXT NOT NULL DEFAULT '[]',
      current_question_index INTEGER DEFAULT 0,
      time_spent_seconds INTEGER DEFAULT 0,
      status TEXT DEFAULT 'in_progress',
      completed_at INTEGER,
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )
  `);
  await addColumn(db, "user_midterms", "name TEXT");
  await addColumn(db, "user_midterms", "template_type TEXT");
  await addColumn(db, "user_midterms", "config_json TEXT");
  await addColumn(db, "user_midterms", 'question_ids TEXT DEFAULT "[]"');
  await addColumn(db, "user_midterms", "current_question_index INTEGER DEFAULT 0");
  await addColumn(db, "user_midterms", "time_spent_seconds INTEGER DEFAULT 0");
  await addColumn(db, "user_midterms", 'status TEXT DEFAULT "in_progress"');
  await addColumn(db, "user_midterms", "completed_at INTEGER");
  await addColumn(db, "user_midterms", "created_at INTEGER");
  await addColumn(db, "user_midterms", "updated_at INTEGER");
  await runSql(db, "CREATE INDEX IF NOT EXISTS idx_user_midterms_user_course_status ON user_midterms(user_id, course_id, status)");
  await runSql(db, "CREATE INDEX IF NOT EXISTS idx_user_midterms_updated_at ON user_midterms(updated_at DESC)");
}
__name(ensureUserMidtermsTable, "ensureUserMidtermsTable");
async function ensureFeatureUsageTable(db) {
  await runSql(db, `
    CREATE TABLE IF NOT EXISTS feature_usage (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      feature_type TEXT NOT NULL CHECK(feature_type IN ('technique', 'pattern')),
      feature_id TEXT NOT NULL,
      created_at INTEGER NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )
  `);
  await runSql(db, "CREATE INDEX IF NOT EXISTS idx_feature_usage_user_type_created ON feature_usage(user_id, feature_type, created_at)");
  await runSql(db, "CREATE INDEX IF NOT EXISTS idx_feature_usage_user_type_feature ON feature_usage(user_id, feature_type, feature_id)");
}
__name(ensureFeatureUsageTable, "ensureFeatureUsageTable");
async function ensureReferralsTable(db) {
  await addColumn(db, "users", "referral_code TEXT");
  await runSql(db, "CREATE INDEX IF NOT EXISTS idx_users_referral_code ON users(referral_code)");
  await runSql(db, `
    CREATE TABLE IF NOT EXISTS referrals (
      id TEXT PRIMARY KEY,
      referrer_id TEXT NOT NULL,
      referred_user_id TEXT NOT NULL,
      credits_awarded INTEGER DEFAULT 0,
      created_at INTEGER NOT NULL,
      FOREIGN KEY (referrer_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (referred_user_id) REFERENCES users(id) ON DELETE CASCADE
    )
  `);
  await addColumn(db, "referrals", "credits_awarded INTEGER DEFAULT 0");
  await addColumn(db, "referrals", "created_at INTEGER");
  await runSql(db, "CREATE INDEX IF NOT EXISTS idx_referrals_referrer ON referrals(referrer_id)");
}
__name(ensureReferralsTable, "ensureReferralsTable");
async function initializeDatabase(db) {
  await runSql(db, `
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      credits INTEGER DEFAULT 5,
      plan TEXT DEFAULT 'free',
      monthly_credits INTEGER DEFAULT 5,
      has_unlimited INTEGER DEFAULT 0,
      unlimited_until INTEGER,
      credits_reset_at INTEGER,
      stripe_customer_id TEXT,
      stripe_subscription_id TEXT,
      referral_code TEXT UNIQUE,
      is_admin INTEGER DEFAULT 0,
      admin_notes TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);
  await addColumn(db, "users", "referral_code TEXT");
  await addColumn(db, "users", "is_admin INTEGER DEFAULT 0");
  await addColumn(db, "users", "admin_notes TEXT");
  await addColumn(db, "users", "name TEXT");
  await addColumn(db, "users", "credits_reset_at INTEGER");
  await addColumn(db, "users", "stripe_customer_id TEXT");
  await addColumn(db, "users", "stripe_subscription_id TEXT");
  await addColumn(db, "users", 'plan TEXT DEFAULT "free"');
  await addColumn(db, "users", "monthly_credits INTEGER DEFAULT 5");
  await addColumn(db, "users", "has_unlimited INTEGER DEFAULT 0");
  await addColumn(db, "users", "unlimited_until INTEGER");
  await runSql(db, "CREATE INDEX IF NOT EXISTS idx_users_referral_code ON users(referral_code)");
  await runSql(db, `
    CREATE TABLE IF NOT EXISTS sessions (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      expires_at TIMESTAMP NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )
  `);
  await runSql(db, `
    CREATE TABLE IF NOT EXISTS courses (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      description TEXT,
      exam_count INTEGER DEFAULT 0,
      is_active BOOLEAN DEFAULT TRUE,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);
  await runSql(db, `
    CREATE TABLE IF NOT EXISTS exams (
      id TEXT PRIMARY KEY,
      course_id TEXT NOT NULL,
      year INTEGER NOT NULL,
      semester TEXT,
      exam_type TEXT NOT NULL,
      total_points INTEGER,
      exam_date INTEGER,
      upload_date INTEGER,
      processed BOOLEAN DEFAULT FALSE,
      FOREIGN KEY (course_id) REFERENCES courses(id)
    )
  `);
  await addColumn(db, "exams", "difficulty_label TEXT");
  await addColumn(db, "exams", "course_code TEXT");
  await runSql(db, `
    CREATE TABLE IF NOT EXISTS topics (
      id TEXT PRIMARY KEY,
      course_id TEXT NOT NULL,
      name TEXT NOT NULL,
      slug TEXT NOT NULL,
      category TEXT NOT NULL,
      section TEXT,
      difficulty INTEGER CHECK (difficulty BETWEEN 1 AND 5),
      frequency_score DECIMAL(3,2),
      avg_points DECIMAL(4,1),
      total_appearances INTEGER DEFAULT 0,
      FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE
    )
  `);
  await addColumn(db, "topics", "section TEXT");
  await runSql(db, `
    CREATE TABLE IF NOT EXISTS exam_questions (
      id TEXT PRIMARY KEY,
      exam_id TEXT NOT NULL,
      course_id TEXT NOT NULL,
      question_number TEXT NOT NULL,
      question_text TEXT NOT NULL,
      solution_steps TEXT NOT NULL,
      answer TEXT NOT NULL,
      topic_id TEXT NOT NULL,
      section TEXT NOT NULL CHECK(section IN ('3.1', '3.2', '3.3', '3.4', '3.7', '4.1', '4.2', '4.5')),
      source_section_label TEXT,
      source_topic_label TEXT,
      source_difficulty_label TEXT,
      techniques TEXT NOT NULL,
      points INTEGER NOT NULL,
      difficulty INTEGER CHECK(difficulty BETWEEN 1 AND 5),
      is_tricky INTEGER DEFAULT 0,
      estimated_time INTEGER,
      has_subparts INTEGER DEFAULT 0,
      subparts_json TEXT,
      canonical_form TEXT,
      similar_to_exams TEXT,
      source_exam_year INTEGER NOT NULL,
      source_exam_type TEXT NOT NULL,
      source_points INTEGER NOT NULL,
      source_type TEXT DEFAULT 'exam_archive',
      is_generated INTEGER DEFAULT 0,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (exam_id) REFERENCES exams(id) ON DELETE CASCADE,
      FOREIGN KEY (course_id) REFERENCES courses(id),
      FOREIGN KEY (topic_id) REFERENCES topics(id)
    )
  `);
  await addColumn(db, "exam_questions", "source_section_label TEXT");
  await addColumn(db, "exam_questions", "source_topic_label TEXT");
  await addColumn(db, "exam_questions", "source_difficulty_label TEXT");
  await runSql(db, `
    CREATE TABLE IF NOT EXISTS practice_questions (
      id TEXT PRIMARY KEY,
      course_id TEXT NOT NULL,
      topic_id TEXT NOT NULL,
      question_text TEXT NOT NULL,
      solution_steps TEXT NOT NULL,
      answer TEXT NOT NULL,
      section TEXT NOT NULL,
      techniques TEXT NOT NULL,
      difficulty INTEGER CHECK(difficulty BETWEEN 1 AND 5),
      is_tricky INTEGER DEFAULT 0,
      estimated_time INTEGER,
      has_subparts INTEGER DEFAULT 0,
      subparts_json TEXT,
      canonical_form TEXT,
      practice_type TEXT,
      is_generated INTEGER DEFAULT 0,
      based_on_exam_id TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (course_id) REFERENCES courses(id),
      FOREIGN KEY (topic_id) REFERENCES topics(id)
    )
  `);
  await runSql(db, `
    CREATE TABLE IF NOT EXISTS conceptual_questions (
      id TEXT PRIMARY KEY,
      course_id TEXT NOT NULL,
      topic_id TEXT NOT NULL,
      question_text TEXT NOT NULL,
      solution_steps TEXT NOT NULL,
      answer TEXT NOT NULL,
      section TEXT NOT NULL,
      techniques TEXT NOT NULL,
      difficulty INTEGER CHECK(difficulty BETWEEN 1 AND 5),
      estimated_time INTEGER,
      question_type TEXT NOT NULL,
      options_json TEXT,
      correct_option TEXT,
      is_generated INTEGER DEFAULT 0,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (course_id) REFERENCES courses(id),
      FOREIGN KEY (topic_id) REFERENCES topics(id)
    )
  `);
  await runSql(db, "DROP VIEW IF EXISTS questions_unified");
  await runSql(db, `
    CREATE VIEW IF NOT EXISTS questions_unified AS
    SELECT
      'exam' AS source_table,
      eq.id,
      eq.exam_id,
      eq.course_id,
      eq.question_number,
      eq.question_text,
      eq.solution_steps,
      eq.answer,
      eq.topic_id,
      eq.section,
      eq.techniques,
      eq.points,
      eq.difficulty,
      eq.is_tricky,
      eq.estimated_time,
      eq.has_subparts,
      eq.subparts_json,
      eq.canonical_form,
      eq.similar_to_exams,
      eq.source_type,
      eq.created_at,
      eq.updated_at,
      NULL AS practice_type,
      NULL AS question_type,
      NULL AS options_json,
      NULL AS correct_option,
      eq.is_generated,
      NULL AS based_on_exam_id
    FROM exam_questions eq

    UNION ALL

    SELECT
      'practice' AS source_table,
      pq.id,
      NULL AS exam_id,
      pq.course_id,
      NULL AS question_number,
      pq.question_text,
      pq.solution_steps,
      pq.answer,
      pq.topic_id,
      pq.section,
      pq.techniques,
      NULL AS points,
      pq.difficulty,
      pq.is_tricky,
      pq.estimated_time,
      pq.has_subparts,
      pq.subparts_json,
      pq.canonical_form,
      '[]' AS similar_to_exams,
      'practice' AS source_type,
      pq.created_at,
      pq.updated_at,
      pq.practice_type,
      NULL AS question_type,
      NULL AS options_json,
      NULL AS correct_option,
      pq.is_generated,
      pq.based_on_exam_id
    FROM practice_questions pq

    UNION ALL

    SELECT
      'conceptual' AS source_table,
      cq.id,
      NULL AS exam_id,
      cq.course_id,
      NULL AS question_number,
      cq.question_text,
      cq.solution_steps,
      cq.answer,
      cq.topic_id,
      cq.section,
      cq.techniques,
      NULL AS points,
      cq.difficulty,
      0 AS is_tricky,
      cq.estimated_time,
      0 AS has_subparts,
      NULL AS subparts_json,
      NULL AS canonical_form,
      '[]' AS similar_to_exams,
      'conceptual' AS source_type,
      cq.created_at,
      cq.updated_at,
      NULL AS practice_type,
      cq.question_type,
      cq.options_json,
      cq.correct_option,
      0 AS is_generated,
      NULL AS based_on_exam_id
    FROM conceptual_questions cq
  `);
  await runSql(db, `
    CREATE TABLE IF NOT EXISTS question_patterns (
      id TEXT PRIMARY KEY,
      course_id TEXT NOT NULL,
      topic_id TEXT NOT NULL,
      name TEXT NOT NULL,
      techniques TEXT,
      canonical_form TEXT,
      appearance_count INTEGER DEFAULT 0,
      appearance_rate DECIMAL(3,2),
      first_seen_year INTEGER,
      last_seen_year INTEGER,
      example_question_id TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE,
      FOREIGN KEY (topic_id) REFERENCES topics(id) ON DELETE CASCADE
    )
  `);
  await ensurePatternWorkbenchTable(db);
  await ensureTechniqueMasteryTable(db);
  await ensureUserMidtermsTable(db);
  await ensureFeatureUsageTable(db);
  await runSql(db, `
    CREATE TABLE IF NOT EXISTS credit_transactions (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      amount INTEGER NOT NULL,
      type TEXT NOT NULL,
      description TEXT,
      stripe_payment_intent_id TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )
  `);
  await runSql(db, `
    CREATE TABLE IF NOT EXISTS contact_submissions (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      subject TEXT,
      message TEXT NOT NULL,
      page_url TEXT,
      user_agent TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      status TEXT DEFAULT 'new',
      replied_at INTEGER,
      replied_by TEXT,
      reply_message TEXT
    )
  `);
  await addColumn(db, "contact_submissions", "replied_at INTEGER");
  await addColumn(db, "contact_submissions", "replied_by TEXT");
  await addColumn(db, "contact_submissions", "reply_message TEXT");
  await ensurePasswordChangeCodesTable(db);
  await ensurePasswordResetTokensTable(db);
  await ensureLoginRateLimitTable(db);
  await ensureSignupVerificationTable(db);
  await runSql(db, "CREATE INDEX IF NOT EXISTS idx_users_email ON users(email)");
  await runSql(db, "CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id)");
  await runSql(db, "CREATE INDEX IF NOT EXISTS idx_topics_course ON topics(course_id)");
  await runSql(db, "CREATE INDEX IF NOT EXISTS idx_topics_category ON topics(category)");
  await runSql(db, "CREATE INDEX IF NOT EXISTS idx_exam_questions_topic ON exam_questions(topic_id)");
  await runSql(db, "CREATE INDEX IF NOT EXISTS idx_exam_questions_course ON exam_questions(course_id)");
  await runSql(db, "CREATE INDEX IF NOT EXISTS idx_exam_questions_section ON exam_questions(section)");
  await runSql(db, "CREATE INDEX IF NOT EXISTS idx_transactions_user_type ON credit_transactions(user_id, type)");
  await runSql(db, "CREATE INDEX IF NOT EXISTS idx_transactions_user_created ON credit_transactions(user_id, created_at)");
  await runSql(db, `
    INSERT OR IGNORE INTO courses (id, name, description, exam_count) VALUES
    ('calc2', 'Calculus 2', 'Integration techniques, series, parametric equations, and applications', 5)
  `);
}
__name(initializeDatabase, "initializeDatabase");

// worker/src/data/ibp-content.json
var ibp_content_default = {
  topic_id: "integration_by_parts",
  meta: {
    display_name: "Integration by Parts (The 3 Types)",
    course_context: "Calculus 2 (MTH240)",
    professor_methodology: "Strict classification into 3 Types. Type 2 usually leads to 'Manipulation' (Section II of notes). Type 3 requires algebraic solving.",
    core_formula: "\\int u \\, dv = uv - \\int v \\, du",
    description: "Strategies for integrating products. Identify if it is a 'Reduction' (Type 1), 'Algebraic Swap' (Type 2), or 'Cyclic' (Type 3) problem."
  },
  patterns: [
    {
      id: "type_1_reduction",
      name: "Type 1: Power Reduction",
      recognition_signal: "Polynomial (x^n) \xD7 Exponential/Trig",
      canonical_forms: [
        "\\int x^n e^{ax} \\, dx",
        "\\int x^n \\sin(ax) \\, dx"
      ],
      logic: "Differentiate x^n until it dies. Integrate the other term.",
      efficiency_trick: {
        name: "The Tabular (D.I.) Method",
        trigger: "Power n \u2265 2",
        steps: [
          "Col 1 (Signs): Alternating (+, -, +, -).",
          "Col 2 (D): Diff x^n to 0.",
          "Col 3 (I): Integrate v repeatedly.",
          "Multiply diagonals. Stop at 0."
        ]
      },
      pitfalls: [
        {
          name: "Coefficient Drift",
          description: "Forgetting to divide by 'a' each time you integrate e^{ax}. (e.g. 1/2, then 1/4, then 1/8)."
        }
      ],
      worked_example: {
        title: "Tabular Method (Generalized)",
        problem_latex: "\\int x^2 e^{ax} \\, dx",
        solution_steps: [
          { step: 1, action: "Setup Table", reasoning: "D column: differentiate x^2 until 0. I column: integrate e^{ax} repeatedly. Signs alternate (+, -, +, -).", latex: "\\begin{array}{c|c|c} (+) & x^2 & e^{ax} \\\\ (-) & 2x & \\frac{1}{a}e^{ax} \\\\ (+) & 2 & \\frac{1}{a^2}e^{ax} \\\\ (-) & 0 & \\frac{1}{a^3}e^{ax} \\end{array}" },
          { step: 2, action: "Multiply Diagonals", reasoning: "Multiply each D-I pair along the diagonal, apply the sign, and sum. Stop when D column hits 0.", latex: "(+)(x^2)(\\frac{1}{a}e^{ax}) + (-)(2x)(\\frac{1}{a^2}e^{ax}) + (+)(2)(\\frac{1}{a^3}e^{ax})" },
          { step: 3, action: "Final Answer", reasoning: "Simplify each term. Do not integrate the last row.", latex: "= \\frac{x^2}{a}e^{ax} - \\frac{2x}{a^2}e^{ax} + \\frac{2}{a^3}e^{ax} + C" }
        ]
      }
    },
    {
      id: "type_2_creation",
      name: "Type 2: Algebraic Creation (The 'Swap')",
      recognition_signal: "Logarithms (ln) or Inverse Trig (arctan, arcsin)",
      canonical_forms: [
        "\\int x^n \\ln(ax) \\, dx",
        "\\int \\arctan(ax) \\, dx"
      ],
      logic: "These MUST be 'u'. Differentiating them creates algebraic fractions.",
      efficiency_trick: {
        name: "The Hidden 1 & Manipulation",
        trigger: "Inverse Trig alone (e.g. \u222B arctan x dx)",
        description: "Set dv = 1 dx. After IBP, use the 'Manipulation Toolbox' on the result.",
        manipulation_toolbox: [
          "Separating Numerator: (A+B)/C -> A/C + B/C",
          "Long Division: If degree top \u2265 degree bottom",
          "+1/-1 Trick: x^2/(1+x^2) -> (x^2+1-1)/(1+x^2)",
          "Completing the Square: For roots like \u221A(x^2-4x+5)"
        ]
      },
      pitfalls: [
        {
          name: "The Dead End",
          description: "Choosing u=x makes the problem harder. Always prioritize Logs/InvTrig for 'u'."
        }
      ],
      worked_example: {
        title: "Hidden 1 + U-Sub",
        problem_latex: "\\int \\arctan(ax) \\, dx",
        solution_steps: [
          { step: 1, action: "Setup IBP", reasoning: "Inverse trig MUST be u. Set dv = 1 dx (the 'hidden 1').", latex: "u = \\arctan(ax), \\; dv = 1 dx \\implies du = \\frac{a}{1+a^2x^2}dx, \\; v=x" },
          { step: 2, action: "Apply IBP Formula", reasoning: "uv - int v du. The new integral has derivative pattern in numerator.", latex: "x \\arctan(ax) - \\int \\frac{ax}{1+a^2x^2} dx" },
          { step: 3, action: "U-Substitution", reasoning: "w = 1+a^2x^2, dw = 2a^2x dx. So ax dx = dw/(2a).", latex: "w = 1+a^2x^2 \\implies dw = 2a^2x dx \\implies \\frac{dw}{2a} = ax dx" },
          { step: 4, action: "Integrate and Back-Substitute", reasoning: "int (1/w)(dw/(2a)) = (1/(2a)) ln|w|. Replace w with 1+a^2x^2.", latex: "x \\arctan(ax) - \\frac{1}{2a}\\ln(1+a^2x^2) + C" }
        ]
      }
    },
    {
      id: "type_3_cyclic",
      name: "Type 3: The Phoenix (Cyclic)",
      recognition_signal: "Exponential (e^x) \xD7 Sine/Cosine",
      canonical_forms: [
        "\\int e^{ax} \\cos(bx) \\, dx"
      ],
      logic: "The integral never dies. It cycles. Solve algebraically.",
      efficiency_trick: {
        name: "The 'I' Method",
        trigger: "Exp * Trig",
        steps: [
          "1. Let I = original integral.",
          "2. IBP twice.",
          "3. Solve linear equation: I = Terms - kI  ->  (1+k)I = Terms."
        ]
      },
      pitfalls: [
        {
          name: "The Missing Divisor",
          description: "Forgetting to divide by (1+k) at the very end."
        }
      ],
      worked_example: {
        title: "Cyclic Solving",
        problem_latex: "\\int e^{ax} \\cos(bx) \\, dx",
        solution_steps: [
          { step: 1, action: "Let I = Integral", reasoning: "Define I so we can solve for it algebraically after IBP twice.", latex: "I = \\int e^{ax} \\cos(bx) dx" },
          { step: 2, action: "IBP First Time", reasoning: "u = cos(bx), dv = e^{ax} dx. du = -b sin(bx) dx, v = e^{ax}/a.", latex: "I = \\frac{e^{ax}}{a}\\cos(bx) + \\frac{b}{a}\\int e^{ax}\\sin(bx) dx" },
          { step: 3, action: "IBP Second Time", reasoning: "On new integral: u = sin(bx), dv = e^{ax} dx. Integral of e^{ax}cos(bx) reappears \u2014 that is I.", latex: "\\frac{b}{a}\\int e^{ax}\\sin(bx) dx = \\frac{b}{a^2}e^{ax}\\sin(bx) - \\frac{b^2}{a^2}I" },
          { step: 4, action: "Combine and Solve for I", reasoning: "I = Terms - (b^2/a^2)I. Add (b^2/a^2)I: I(1 + b^2/a^2) = Terms.", latex: "I = \\frac{e^{ax}}{a}\\cos(bx) + \\frac{b}{a^2}e^{ax}\\sin(bx) - \\frac{b^2}{a^2}I \\implies I(\\frac{a^2+b^2}{a^2}) = \\frac{e^{ax}}{a^2}(a\\cos(bx)+b\\sin(bx))" },
          { step: 5, action: "Divide and Simplify", reasoning: "Multiply both sides by a^2/(a^2+b^2).", latex: "I = \\frac{e^{ax}(a\\cos(bx) + b\\sin(bx))}{a^2+b^2} + C" }
        ]
      }
    }
  ],
  study_strategy: [
    "1. CHECK: Is there a Log/InvTrig? -> Type 2 (Swap).",
    "2. CHECK: Is there a Poly x^n (n\u22652)? -> Type 1 (Tabular).",
    "3. CHECK: Is it Exp*Trig? -> Type 3 (Cyclic 'I').",
    "4. ALERT: If Type 2, prepare to use Long Division or +1/-1 on the next step."
  ],
  confidence_checklist: [
    "I can identify the 'Type' in <5 seconds.",
    "I can use Tabular IBP without sign errors.",
    "I remember the '+1 -1' trick for Type 2 integrals."
  ]
};

// worker/src/data/patternWorkbenchSeed.ts
var PATTERN_WORKBENCH_SEED = [
  {
    "id": "pattern_demo",
    "name": "Demo Pattern",
    "description": "Pattern workbench demo - a simple pattern to demonstrate the 4-phase learning flow.",
    "canonical_form_latex": "\\int x^2 \\, dx",
    "identification_signal": "A simple polynomial integral for demonstration purposes.",
    "frequency": "High",
    "strategy": {
      "step_1": "Identify the power rule form.",
      "step_2": "Apply the power rule: increase exponent by 1, divide by new exponent."
    },
    "exam_references": [],
    "related_techniques": [
      "power_rule"
    ],
    "workbench": {
      "generated_content_notice": "Generated content notice.",
      "phase_1_recognition": {
        "purpose": "Recognize this pattern quickly.",
        "gating": {
          "spot_it_min_percent_to_unlock_quiz": 50,
          "spot_it_weight_percent": 40,
          "quiz_weight_percent": 60,
          "pass_min_percent": 60
        },
        "flashcards": [
          {
            "front": {
              "type": "cue",
              "text": "Simple polynomial with power term."
            },
            "back": {
              "title": "Power rule applies",
              "explanation": "Use the standard power rule for integration."
            }
          }
        ],
        "spot_it": {
          "instructions": "Spot the match.",
          "items": [
            {
              "prompt_latex": "\\int x^2 \\, dx",
              "is_match": true,
              "key_cue": "Simple power rule form.",
              "explanation": "This is a match."
            },
            {
              "prompt_latex": "\\int e^x \\, dx",
              "is_match": false,
              "key_cue": "Not a power rule.",
              "explanation": "This is not a match."
            }
          ]
        },
        "recognition_quiz": {
          "instructions": "Choose best answer.",
          "items": [
            {
              "question": "Best first move?",
              "choices": ["power rule", "substitution"],
              "answer_index": 0,
              "explanation": "Apply power rule first."
            }
          ]
        }
      },
      "phase_2_strategy": {
        "purpose": "Follow strategy steps.",
        "steps": [
          {
            "title": "Step One",
            "instruction": "Identify the exponent.",
            "why": "It determines the new exponent and divisor.",
            "how_to": ["Look at the power of x"],
            "common_errors": ["Forgetting to add 1 to exponent"],
            "checkpoint": {
              "question": "What is the checkpoint answer?",
              "answer": "identify",
              "explanation": "Always identify first."
            }
          }
        ]
      },
      "phase_3_practice": {
        "purpose": "Practice confidently.",
        "pass_rule": { "correct_required": 1, "unlock_progressive": true },
        "difficulty_order": ["Easy"],
        "problem_cards": [
          {
            "id": "demo-1",
            "difficulty": "Easy",
            "source": "generated_study_material",
            "task": "Compute",
            "prompt_latex": "\\int x^2 \\, dx",
            "solution": {
              "steps": ["Use power rule."],
              "final_answer_latex": "\\frac{x^3}{3}+C",
              "verification": "Differentiate result."
            }
          }
        ]
      },
      "phase_4_mastery": {
        "unlock": "Awarded after practice pass.",
        "mastery_stamp": { "title": "Demo Mastery", "pattern_id": "pattern_demo" },
        "what_mastery_means": ["You can recognize and solve this pattern."],
        "stats_shown_to_student": ["recognition_score_percent", "practice_correct_count"]
      }
    },
    "variant_drills": [
      {
        "id": "variant-demo",
        "type": "structural_twin",
        "question_variant_1": "x^3",
        "question_variant_2": "x^4",
        "significance": "Method is identical.",
        "action_item": "Practice both.",
        "workbench_drill_plan": {
          "use_in_phase_3_practice": "Include both twin forms.",
          "student_check": "Verify by differentiation."
        }
      }
    ]
  },
  {
    "id": "pattern_ibp_presub",
    "name": "The 'Pre-Sub' Integration by Parts",
    "description": "An integral that looks like IBP but requires a u-substitution first to remove a radical.",
    "canonical_form_latex": "\\int \\frac{e^{a\\sqrt{x}} \\cdot \\text{trig}(b\\sqrt{x})}{\\sqrt{x}} \\, dx",
    "identification_signal": "A transcendental function (exponential or trig) with \\sqrt{x} inside, explicitly divided by \\sqrt{x}.",
    "frequency": "High",
    "strategy": {
      "step_1": "Ignore Integration by Parts initially.",
      "step_2": "Perform the substitution w = \\sqrt{x} immediately (dw = 1/(2\\sqrt{x}) dx).",
      "step_3": "The integral transforms into a standard Type 3 Cyclic integral (e.g., \\int e^{aw} \\sin(bw) dw).",
      "step_4": "Apply IBP twice to solve the cyclic form."
    },
    "exam_references": [
      "Winter 2025 Midterm, Q1",
      "Winter 2015 Midterm 1, Q3"
    ],
    "related_techniques": [
      "integration_by_parts",
      "cyclic_integration",
      "u_substitution"
    ],
    "workbench": {
      "flow_alignment": {
        "phase_1": {
          "name": "Recognition",
          "pass_threshold": "60% overall (40% spot-it + 60% quiz)",
          "spot_it_gate_to_quiz": ">= 50%"
        },
        "phase_2": {
          "name": "Strategy",
          "pass_threshold": "All checkpoints passed"
        },
        "phase_3": {
          "name": "Practice",
          "pass_threshold": "6 correct answers required"
        },
        "phase_4": {
          "name": "Mastery",
          "pass_threshold": "Automatic after practice"
        }
      },
      "phase_1_recognition": {
        "purpose": "Recognize when a substitution is required before Integration by Parts becomes effective.",
        "gating": {
          "spot_it_min_percent_to_unlock_quiz": 50,
          "spot_it_weight_percent": 40,
          "quiz_weight_percent": 60,
          "pass_min_percent": 60
        },
        "flashcards": [
          {
            "front": {
              "type": "cue",
              "text": "Inside the trig/exponential you see \\sqrt{x}. Outside you see a factor like 1/\\sqrt{x}."
            },
            "back": {
              "title": "Substitution cancels the radical",
              "explanation": "Let w=\\sqrt{x}. Then dx=2w\\,dw cancels the 1/\\sqrt{x} factor."
            }
          },
          {
            "front": {
              "type": "cue",
              "latex": "\\int \\frac{e^{a\\sqrt{x}}\\sin(b\\sqrt{x})}{\\sqrt{x}}\\,dx"
            },
            "back": {
              "title": "Canonical structure",
              "explanation": "After w=\u221Ax, this becomes a standard cyclic integral \u222B e^{aw} sin(bw) dw."
            }
          },
          {
            "front": {
              "type": "cue",
              "latex": "w=\\sqrt{x}\\quad\\Rightarrow\\quad dx=2w\\,dw"
            },
            "back": {
              "title": "Key substitution",
              "explanation": "This is the move that turns the problem into a familiar IBP cycle."
            }
          },
          {
            "front": {
              "type": "non_cue",
              "text": "The inside is \u221Ax but there is no 1/\u221Ax (or w) factor to balance dx."
            },
            "back": {
              "title": "Near miss",
              "explanation": "Without the balancing factor, the substitution may still work, but it will not simplify into the clean cyclic form."
            }
          },
          {
            "front": {
              "type": "non_cue",
              "text": "The inside is x (not \u221Ax)."
            },
            "back": {
              "title": "Different pattern",
              "explanation": "Then you have the standard cyclic integral directly; no pre-sub is needed."
            }
          }
        ],
        "spot_it": {
          "instructions": "Decide match / not-match. Then read the explanation.",
          "items": [
            {
              "prompt_latex": "\\int \\frac{e^{2\\sqrt{x}}\\sin(3\\sqrt{x})}{\\sqrt{x}}\\,dx",
              "is_match": true,
              "key_cue": "\u221Ax inside and 1/\u221Ax outside.",
              "explanation": "w=\u221Ax makes dx=2w dw, which cancels 1/\u221Ax and yields 2\u222B e^{2w} sin(3w) dw."
            },
            {
              "prompt_latex": "\\int e^{2x}\\sin(3x)\\,dx",
              "is_match": false,
              "key_cue": "No \u221Ax inside.",
              "explanation": "Already a cyclic IBP integral; the pre-sub step is not required."
            },
            {
              "prompt_latex": "\\int \\frac{e^{\\sqrt{x}}\\cos(\\sqrt{x})}{2\\sqrt{x}}\\,dx",
              "is_match": true,
              "key_cue": "Exact dw factor present.",
              "explanation": "The factor 1/(2\u221Ax) matches dw exactly, making the substitution especially clean."
            },
            {
              "prompt_latex": "\\int \\frac{e^{\\sqrt{x}}\\sin(\\sqrt{x})}{x}\\,dx",
              "is_match": false,
              "key_cue": "Outside factor does not match dx transform.",
              "explanation": "The outside factor is 1/x, not 1/\u221Ax, so w=\u221Ax does not produce the clean cyclic form."
            },
            {
              "prompt_latex": "\\int_1^9 \\frac{e^{\\sqrt{x}}\\cos(2\\sqrt{x})}{\\sqrt{x}}\\,dx",
              "is_match": true,
              "key_cue": "Same cue with a definite integral.",
              "explanation": "Same structure with bounds; w=\u221Ax changes bounds to 1\u21921 and 9\u21923."
            }
          ]
        },
        "recognition_quiz": {
          "instructions": "Choose the best answer. Explanations appear after each question.",
          "items": [
            {
              "question": "Why is w=\u221Ax the first move?",
              "choices": [
                "It removes \u221Ax from inside the trig/exponential and cancels the outside 1/\u221Ax factor",
                "It avoids Integration by Parts entirely",
                "It turns the integral into a geometric series",
                "It always makes the integral equal 0"
              ],
              "answer_index": 0,
              "explanation": "This substitution converts the integral into a standard cyclic form that IBP can solve."
            },
            {
              "question": "After substituting w=\u221Ax, what type of integral do you typically get?",
              "choices": [
                "\\int e^{aw}\\sin(bw)\\,dw or \\int e^{aw}\\cos(bw)\\,dw",
                "\\int \\frac{1}{w}\\,dw",
                "\\int w^w\\,dw",
                "\\int \\sec^2(w)\\,dw"
              ],
              "answer_index": 0,
              "explanation": "These are the classic cyclic IBP integrals."
            }
          ]
        }
      },
      "phase_2_strategy": {
        "purpose": "Execute: pre-sub \u2192 cyclic integral \u2192 IBP twice \u2192 substitute back.",
        "steps": [
          {
            "title": "Do the pre-substitution immediately",
            "instruction": "Perform the substitution w = \\sqrt{x} immediately (dw = 1/(2\\sqrt{x}) dx).",
            "why": "It transforms the problem into a clean standard form. Waiting and starting IBP in x creates unnecessary mess.",
            "how_to": [
              "Let w=\\sqrt{x}\\Rightarrow x=w^2.",
              "Then dx=2w\\,dw.",
              "Replace every \u221Ax with w, and replace dx using 2w dw. The outside 1/\u221Ax becomes 1/w and cancels."
            ],
            "common_errors": [
              "Forgetting to convert dx",
              "Substituting \u221Ax=w but leaving some x terms unconverted"
            ],
            "checkpoint": {
              "question": "If w=\u221Ax, what is dx in terms of w?",
              "answer": "dx=2w\\,dw",
              "explanation": "Differentiate x=w^2 to get dx=2w dw."
            }
          },
          {
            "title": "Recognize the cyclic integral in w",
            "instruction": "The integral transforms into a standard Type 3 Cyclic integral (e.g., \\int e^{aw} \\sin(bw) dw).",
            "why": "Once in w, the integral becomes a standard exponential-trig product. This is where IBP becomes effective.",
            "how_to": [
              "You should reach an integral like 2\\int e^{aw}\\sin(bw)\\,dw or 2\\int e^{aw}\\cos(bw)\\,dw.",
              "At this point, you can use the standard cyclic IBP method (IBP twice) to solve."
            ],
            "common_errors": [
              "Thinking the problem is done after substitution",
              "Not factoring out the constant 2 from dx"
            ],
            "checkpoint": {
              "question": "What is the goal form after substitution?",
              "answer": "\\int e^{aw}\\sin(bw)\\,dw or \\int e^{aw}\\cos(bw)\\,dw",
              "explanation": "That form is solvable by cyclic IBP."
            }
          },
          {
            "title": "Solve the cyclic integral using IBP twice",
            "instruction": "Apply IBP twice to solve the cyclic form.",
            "why": "These integrals repeat after two IBP applications, allowing you to solve for the original integral algebraically.",
            "how_to": [
              "For I=\\int e^{aw}\\sin(bw)\\,dw:",
              "1) Let u=\\sin(bw), dv=e^{aw}dw \u2192 v=\\frac{1}{a}e^{aw}.",
              "2) After the first IBP, you will get an integral involving \\int e^{aw}\\cos(bw)\\,dw.",
              "3) Apply IBP again to that cosine integral, then substitute back to solve for I.",
              "Final standard result (can be verified by differentiation):",
              "\\int e^{aw}\\sin(bw)\\,dw=\\frac{e^{aw}(a\\sin(bw)-b\\cos(bw))}{a^2+b^2}+C.",
              "\\int e^{aw}\\cos(bw)\\,dw=\\frac{e^{aw}(a\\cos(bw)+b\\sin(bw))}{a^2+b^2}+C."
            ],
            "common_errors": [
              "Losing track of signs between sine and cosine",
              "Forgetting to solve algebraically for the original integral"
            ],
            "checkpoint": {
              "question": "What is a reliable way to confirm the final formula?",
              "answer": "Differentiate the final expression to see if you recover the integrand.",
              "explanation": "Differentiation is the fastest correctness check here."
            }
          }
        ]
      },
      "phase_3_practice": {
        "purpose": "Practice transforming \u221Ax integrals into solvable cyclic integrals.",
        "pass_rule": {
          "correct_required": 6,
          "unlock_progressive": true
        },
        "difficulty_order": [
          "Easy",
          "Medium",
          "Hard",
          "Tricky",
          "Exam-Style"
        ],
        "problem_cards": [
          {
            "id": "presub_01",
            "difficulty": "Easy",
            "source": "generated_study_material",
            "task": "Compute the integral.",
            "prompt_latex": "\\int \\frac{e^{2\\sqrt{x}}\\sin(3\\sqrt{x})}{\\sqrt{x}}\\,dx",
            "solution": {
              "steps": [
                "Let w=\\sqrt{x}\\Rightarrow dx=2w\\,dw and \\frac{1}{\\sqrt{x}}=\\frac{1}{w}.",
                "The w cancels: \\int \\frac{e^{2w}\\sin(3w)}{w}\\,2w\\,dw = 2\\int e^{2w}\\sin(3w)\\,dw.",
                "Use the standard cyclic result: \\int e^{aw}\\sin(bw)\\,dw=\\frac{e^{aw}(a\\sin(bw)-b\\cos(bw))}{a^2+b^2}+C.",
                "Here a=2, b=3: 2\\cdot \\frac{e^{2w}(2\\sin(3w)-3\\cos(3w))}{2^2+3^2}+C.",
                "Substitute w=\\sqrt{x}."
              ],
              "final_answer_latex": "\\frac{2e^{2\\sqrt{x}}\\left(2\\sin(3\\sqrt{x})-3\\cos(3\\sqrt{x})\\right)}{13}+C",
              "verification": "Differentiate the final expression (chain rule with \u221Ax) to confirm it returns the original integrand."
            }
          },
          {
            "id": "presub_02",
            "difficulty": "Easy",
            "source": "generated_study_material",
            "task": "Compute the integral.",
            "prompt_latex": "\\int \\frac{e^{\\sqrt{x}}\\cos(\\sqrt{x})}{2\\sqrt{x}}\\,dx",
            "solution": {
              "steps": [
                "Let w=\\sqrt{x}. Then dw=\\frac{1}{2\\sqrt{x}}dx, which matches the outside factor exactly.",
                "So the integral becomes \\int e^{w}\\cos(w)\\,dw.",
                "Use: \\int e^{aw}\\cos(bw)\\,dw=\\frac{e^{aw}(a\\cos(bw)+b\\sin(bw))}{a^2+b^2}+C.",
                "Here a=1, b=1: \\frac{e^{w}(\\cos w+\\sin w)}{2}+C.",
                "Substitute w=\\sqrt{x}."
              ],
              "final_answer_latex": "\\frac{e^{\\sqrt{x}}\\left(\\cos(\\sqrt{x})+\\sin(\\sqrt{x})\\right)}{2}+C",
              "verification": "Differentiate to verify: use dw/dx=1/(2\u221Ax)."
            }
          },
          {
            "id": "presub_03",
            "difficulty": "Medium",
            "source": "generated_study_material",
            "task": "Compute the integral.",
            "prompt_latex": "\\int \\frac{e^{4\\sqrt{x}}\\cos(2\\sqrt{x})}{\\sqrt{x}}\\,dx",
            "solution": {
              "steps": [
                "Let w=\\sqrt{x}\\Rightarrow dx=2w\\,dw and 1/\\sqrt{x}=1/w.",
                "Integral becomes 2\\int e^{4w}\\cos(2w)\\,dw.",
                "Use the cosine formula with a=4, b=2: \\int e^{4w}\\cos(2w)\\,dw=\\frac{e^{4w}(4\\cos(2w)+2\\sin(2w))}{4^2+2^2}+C.",
                "Multiply by 2 and substitute w=\\sqrt{x}."
              ],
              "final_answer_latex": "\\frac{2e^{4\\sqrt{x}}\\left(4\\cos(2\\sqrt{x})+2\\sin(2\\sqrt{x})\\right)}{20}+C=\\frac{e^{4\\sqrt{x}}\\left(4\\cos(2\\sqrt{x})+2\\sin(2\\sqrt{x})\\right)}{10}+C",
              "verification": "Differentiate and simplify to confirm the integrand."
            }
          },
          {
            "id": "presub_04",
            "difficulty": "Hard",
            "source": "generated_study_material",
            "task": "Evaluate the definite integral exactly.",
            "prompt_latex": "\\int_1^9 \\frac{e^{\\sqrt{x}}\\sin(2\\sqrt{x})}{\\sqrt{x}}\\,dx",
            "solution": {
              "steps": [
                "Let w=\\sqrt{x}\\Rightarrow x=w^2, dx=2w\\,dw, 1/\\sqrt{x}=1/w.",
                "Bounds: x=1\u2192w=1, x=9\u2192w=3.",
                "Integral becomes 2\\int_{1}^{3} e^{w}\\sin(2w)\\,dw.",
                "Use \\int e^{w}\\sin(2w)\\,dw=\\frac{e^{w}(1\\cdot\\sin(2w)-2\\cos(2w))}{1^2+2^2}+C=\\frac{e^{w}(\\sin(2w)-2\\cos(2w))}{5}+C.",
                "Multiply by 2 and evaluate from 1 to 3."
              ],
              "final_answer_latex": "\\frac{2}{5}\\left[e^{w}\\left(\\sin(2w)-2\\cos(2w)\\right)\\right]_{1}^{3}",
              "verification": "Differentiate the antiderivative in w to confirm, then evaluate the definite integral."
            }
          },
          {
            "id": "presub_05",
            "difficulty": "Tricky",
            "source": "generated_study_material",
            "task": "Decide whether the pre-sub-to-cyclic pattern applies cleanly. Explain your decision.",
            "prompt_latex": "\\int \\frac{e^{\\sqrt{x}}\\sin(\\sqrt{x})}{x}\\,dx",
            "solution": {
              "steps": [
                "Let w=\\sqrt{x}. Then x=w^2 and dx=2w\\,dw.",
                "The outside factor is 1/x = 1/w^2, so the transformed integrand includes (2w)/(w^2)=2/w.",
                "You get 2\\int \\frac{e^{w}\\sin(w)}{w}\\,dw, which is not the standard cyclic IBP form.",
                "Conclusion: the pattern cue is close (\u221Ax inside), but the required balancing 1/\u221Ax factor is missing. This becomes a different, non-elementary style integral."
              ],
              "final_answer_latex": "\\text{Pattern does not apply cleanly (substitution leaves a }1/w\\text{ factor).}",
              "verification": "Your check: after w=\u221Ax, the integral should become a plain \u222B e^{aw}sin(bw) dw or cos, with no extra 1/w."
            }
          }
        ]
      },
      "phase_4_mastery": {
        "unlock": "Automatically awarded after the Practice pass rule is met.",
        "mastery_stamp": {
          "title": "Pre-Sub + Cyclic IBP Mastered",
          "pattern_id": "pattern_ibp_presub"
        },
        "what_mastery_means": [
          "You spot the \u221Ax + 1/\u221Ax pairing instantly.",
          "You substitute w=\u221Ax correctly and transform bounds when needed.",
          "You can solve the resulting cyclic integral and verify by differentiation."
        ],
        "stats_shown_to_student": [
          "recognition_score_percent",
          "strategy_checkpoint_pass_rate",
          "practice_correct_count",
          "time_spent_seconds"
        ]
      },
      "generated_content_notice": "Practice problems and solutions in the workbench are generated study material designed to match the pattern. They are not claimed to be past exam questions."
    },
    "variant_drills": []
  },
  {
    "id": "pattern_improper_log_power",
    "name": "The 'Log-Power' Improper Integral",
    "description": "A specific convergence test combining Improper Integrals, IBP, and L'Hopital's Rule.",
    "canonical_form_latex": "\\int_1^{\\infty} \\frac{\\ln(x)}{x^p} \\, dx \\quad (p > 1)",
    "identification_signal": "Infinite upper bound, ln(x) in numerator, power of x in denominator.",
    "frequency": "Very High (Exact Duplicate)",
    "strategy": {
      "step_1": "Set up the limit: \\lim_{t \\to \\infty} \\int_1^t ...",
      "step_2": "Use IBP with u = \\ln(x) and dv = x^{-p} dx.",
      "step_3": "Evaluate the limit using L'Hopital's Rule for the term \\frac{\\ln t}{t^{p-1}} (which goes to 0)."
    },
    "exam_references": [
      "Spring 2024 Midterm, Q1",
      "Summer 2025 Midterm, Q1"
    ],
    "related_techniques": [
      "improper_integral_limit",
      "integration_by_parts",
      "l_hopitals_rule"
    ],
    "workbench": {
      "flow_alignment": {
        "phase_1": {
          "name": "Recognition",
          "pass_threshold": "60% overall (40% spot-it + 60% quiz)",
          "spot_it_gate_to_quiz": ">= 50%"
        },
        "phase_2": {
          "name": "Strategy",
          "pass_threshold": "All checkpoints passed"
        },
        "phase_3": {
          "name": "Practice",
          "pass_threshold": "6 correct answers required"
        },
        "phase_4": {
          "name": "Mastery",
          "pass_threshold": "Automatic after practice"
        }
      },
      "phase_1_recognition": {
        "purpose": "Recognize the ln(x)/x^p improper integral family and predict convergence.",
        "gating": {
          "spot_it_min_percent_to_unlock_quiz": 50,
          "spot_it_weight_percent": 40,
          "quiz_weight_percent": 60,
          "pass_min_percent": 60
        },
        "flashcards": [
          {
            "front": {
              "type": "cue",
              "text": "Upper limit is \u221E and the integrand contains ln(x) over a power of x."
            },
            "back": {
              "title": "Convergence depends on p",
              "explanation": "This is a standard improper integral family where p controls convergence and the value can be computed by IBP."
            }
          },
          {
            "front": {
              "type": "cue",
              "latex": "\\int_1^{\\infty}\\frac{\\ln(x)}{x^p}\\,dx"
            },
            "back": {
              "title": "Canonical structure",
              "explanation": "Set up a limit, then use IBP with u=ln(x)."
            }
          },
          {
            "front": {
              "type": "cue",
              "text": "After IBP, you must evaluate a limit like ln(t)/t^{p-1}."
            },
            "back": {
              "title": "Key limit",
              "explanation": "For p>1, ln(t) grows slower than any positive power t^{p-1}, so the ratio goes to 0."
            }
          },
          {
            "front": {
              "type": "non_cue",
              "text": "No ln(x) term, just 1/x^p."
            },
            "back": {
              "title": "Different but related",
              "explanation": "That is the basic p-test integral. This pattern is specifically for the extra ln(x) factor."
            }
          },
          {
            "front": {
              "type": "non_cue",
              "text": "Bounds are finite and there is no discontinuity."
            },
            "back": {
              "title": "Not improper",
              "explanation": "If the integral is proper, you don\u2019t need limit analysis."
            }
          }
        ],
        "spot_it": {
          "instructions": "Decide match / not-match. Then read the explanation.",
          "items": [
            {
              "prompt_latex": "\\int_1^{\\infty}\\frac{\\ln(x)}{x^2}\\,dx",
              "is_match": true,
              "key_cue": "ln(x)/x^p with \u221E bound.",
              "explanation": "Matches the canonical form with p=2 (>1), so it converges and is computable by IBP."
            },
            {
              "prompt_latex": "\\int_1^{\\infty}\\frac{\\ln(x)}{x}\\,dx",
              "is_match": true,
              "key_cue": "Same structure; p controls convergence.",
              "explanation": "Matches the form with p=1, but this one diverges (growth is too slow in denominator)."
            },
            {
              "prompt_latex": "\\int_1^{\\infty}\\frac{1}{x^2}\\,dx",
              "is_match": false,
              "key_cue": "Missing ln(x).",
              "explanation": "No ln(x). This is the simpler p-test, not the log-power pattern."
            },
            {
              "prompt_latex": "\\int_0^{1}\\frac{\\ln(x)}{x^p}\\,dx",
              "is_match": false,
              "key_cue": "Improper at 0, not \u221E.",
              "explanation": "Different improper behavior (near 0) and requires a different analysis."
            },
            {
              "prompt_latex": "\\int_1^{\\infty}\\frac{\\ln(x)}{x^{3/2}}\\,dx",
              "is_match": true,
              "key_cue": "p>1 implies convergence.",
              "explanation": "Same family with p=3/2 (>1), so it converges."
            }
          ]
        },
        "recognition_quiz": {
          "instructions": "Choose the best answer. Explanations appear after each question.",
          "items": [
            {
              "question": "For \u222B_1^\u221E ln(x)/x^p dx, which values of p give convergence?",
              "choices": [
                "p>1",
                "p=1 only",
                "p<1 only",
                "All real p"
              ],
              "answer_index": 0,
              "explanation": "The integral converges exactly when p>1."
            },
            {
              "question": "What is the recommended technique to compute the value when it converges?",
              "choices": [
                "Set up the limit and use Integration by Parts with u=ln(x)",
                "Trig substitution",
                "Partial fractions",
                "Taylor series"
              ],
              "answer_index": 0,
              "explanation": "IBP reduces the log factor and produces a manageable limit."
            }
          ]
        }
      },
      "phase_2_strategy": {
        "purpose": "Compute: limit setup \u2192 IBP \u2192 limit evaluation (L'H\xF4pital) \u2192 final value.",
        "steps": [
          {
            "title": "Rewrite the improper integral as a limit",
            "instruction": "Set up the limit: \\lim_{t \\to \\infty} \\int_1^t ...",
            "why": "Improper integrals are defined via limits. This makes the \u201Cinfinite bound\u201D precise and testable.",
            "how_to": [
              "Replace \\infty with t: \\int_1^{\\infty} = \\lim_{t\\to\\infty}\\int_1^t.",
              "Do not evaluate at \u221E directly."
            ],
            "common_errors": [
              "Forgetting to write the limit",
              "Evaluating at \u221E as if it were a number"
            ],
            "checkpoint": {
              "question": "How do you rewrite the integral with an infinite upper bound?",
              "answer": "\\lim_{t\\to\\infty}\\int_1^t \\frac{\\ln(x)}{x^p}\\,dx",
              "explanation": "That is the definition of the improper integral."
            }
          },
          {
            "title": "Use Integration by Parts to reduce the logarithm",
            "instruction": "Use IBP with u = \\ln(x) and dv = x^{-p} dx.",
            "why": "ln(x) becomes simpler when differentiated (1/x), and x^{-p} integrates cleanly when p\u22601.",
            "how_to": [
              "Choose u=\\ln(x)\\Rightarrow du=\\frac{1}{x}dx.",
              "Choose dv=x^{-p}dx\\Rightarrow v=\\frac{x^{1-p}}{1-p}\\quad (p\\ne 1).",
              "Apply IBP: \u222Bu dv = uv - \u222Bv du."
            ],
            "common_errors": [
              "Using u=x^{-p} and dv=ln(x)dx (harder)",
              "Losing the sign from 1/(1-p)"
            ],
            "checkpoint": {
              "question": "What is v if dv=x^{-p}dx (p\u22601)?",
              "answer": "v=\\frac{x^{1-p}}{1-p}",
              "explanation": "Because \u222Bx^{-p}dx = x^{1-p}/(1-p)."
            }
          },
          {
            "title": "Evaluate the limit carefully (including the key ratio)",
            "instruction": "Evaluate the limit using L'Hopital's Rule for the term \\frac{\\ln t}{t^{p-1}} (which goes to 0).",
            "why": "The boundary term involves ln(t)/t^{p-1}. You must show this goes to 0 for p>1.",
            "how_to": [
              "After IBP, a boundary term looks like \\frac{\\ln(t)}{t^{p-1}} (up to constants).",
              "For p>1, apply L'H\xF4pital to \\frac{\\ln t}{t^{p-1}}: derivative gives \\frac{1/t}{(p-1)t^{p-2}}=\\frac{1}{(p-1)t^{p-1}}\\to 0.",
              "The remaining integral becomes a p-test type integral and converges for p>1.",
              "Final value (for p>1): \\int_1^{\\infty}\\frac{\\ln(x)}{x^p}dx=\\frac{1}{(p-1)^2}."
            ],
            "common_errors": [
              "Not proving the boundary term goes to 0",
              "Forgetting that p must be >1"
            ],
            "checkpoint": {
              "question": "What does ln(t)/t^{p-1} approach when p>1?",
              "answer": "0",
              "explanation": "Logarithms grow slower than any positive power of t."
            }
          }
        ]
      },
      "phase_3_practice": {
        "purpose": "Practice convergence decisions and exact evaluations.",
        "pass_rule": {
          "correct_required": 6,
          "unlock_progressive": true
        },
        "difficulty_order": [
          "Easy",
          "Medium",
          "Hard",
          "Tricky",
          "Exam-Style"
        ],
        "problem_cards": [
          {
            "id": "logpow_01",
            "difficulty": "Easy",
            "source": "generated_study_material",
            "task": "Determine convergence and compute the value.",
            "prompt_latex": "\\int_1^{\\infty}\\frac{\\ln(x)}{x^2}\\,dx",
            "solution": {
              "steps": [
                "Here p=2>1, so the integral converges.",
                "Use the known result: \\int_1^{\\infty}\\frac{\\ln(x)}{x^p}dx=\\frac{1}{(p-1)^2} for p>1.",
                "Plug p=2: value = \\frac{1}{(2-1)^2}=1."
              ],
              "final_answer_latex": "1",
              "verification": "You can verify by doing IBP directly and checking the limit term ln(t)/t \u2192 0."
            }
          },
          {
            "id": "logpow_02",
            "difficulty": "Easy",
            "source": "generated_study_material",
            "task": "Compute the value.",
            "prompt_latex": "\\int_1^{\\infty}\\frac{\\ln(x)}{x^3}\\,dx",
            "solution": {
              "steps": [
                "p=3>1 so it converges.",
                "Value = \\frac{1}{(3-1)^2}=\\frac{1}{4}."
              ],
              "final_answer_latex": "\\frac{1}{4}",
              "verification": "Optional: confirm with IBP and show ln(t)/t^2\u21920."
            }
          },
          {
            "id": "logpow_03",
            "difficulty": "Medium",
            "source": "generated_study_material",
            "task": "Determine convergence and compute the value.",
            "prompt_latex": "\\int_1^{\\infty}\\frac{\\ln(x)}{x^{3/2}}\\,dx",
            "solution": {
              "steps": [
                "p=\\frac{3}{2}>1 so it converges.",
                "Value = \\frac{1}{(p-1)^2}=\\frac{1}{(\\frac{1}{2})^2}=4."
              ],
              "final_answer_latex": "4",
              "verification": "Check: IBP leads to a boundary term ln(t)/t^{1/2}\u21920 and a convergent tail integral."
            }
          },
          {
            "id": "logpow_04",
            "difficulty": "Hard",
            "source": "generated_study_material",
            "task": "State the convergence condition and the value in terms of p.",
            "prompt_latex": "\\int_1^{\\infty}\\frac{\\ln(x)}{x^p}\\,dx",
            "solution": {
              "steps": [
                "The integral converges exactly when p>1.",
                "For p>1, \\int_1^{\\infty}\\frac{\\ln(x)}{x^p}\\,dx=\\frac{1}{(p-1)^2}.",
                "For p=1, it diverges since \u222B ln(x)/x dx = (1/2)(ln x)^2 grows without bound.",
                "For p<1, it diverges because the denominator is too weak (it behaves like 1/x^{p} with p\u22641)."
              ],
              "final_answer_latex": "\\text{Converges iff }p>1,\\quad \\text{value}=\\frac{1}{(p-1)^2}",
              "verification": "A standard check is to do IBP once and confirm the boundary term ln(t)/t^{p-1}\u21920 exactly when p>1."
            }
          },
          {
            "id": "logpow_05",
            "difficulty": "Tricky",
            "source": "generated_study_material",
            "task": "Determine whether it converges.",
            "prompt_latex": "\\int_1^{\\infty}\\frac{\\ln(x)}{x}\\,dx",
            "solution": {
              "steps": [
                "This is the same family with p=1.",
                "Compute the antiderivative: \\int \\frac{\\ln(x)}{x}dx=\\frac{1}{2}(\\ln x)^2 + C.",
                "Evaluate from 1 to t: \\frac{1}{2}(\\ln t)^2 - 0.",
                "As t\u2192\u221E, (\\ln t)^2\u2192\u221E, so the integral diverges."
              ],
              "final_answer_latex": "\\text{Diverges}",
              "verification": "The quick check: when p=1, the integral reduces to a square-log growth at infinity."
            }
          }
        ]
      },
      "phase_4_mastery": {
        "unlock": "Automatically awarded after the Practice pass rule is met.",
        "mastery_stamp": {
          "title": "Log-Power Improper Integral Mastered",
          "pattern_id": "pattern_improper_log_power"
        },
        "what_mastery_means": [
          "You can decide convergence using p>1 immediately.",
          "You can compute the value using IBP and the key limit.",
          "You can justify the boundary term going to 0 (or not)."
        ],
        "stats_shown_to_student": [
          "recognition_score_percent",
          "strategy_checkpoint_pass_rate",
          "practice_correct_count",
          "time_spent_seconds"
        ]
      },
      "generated_content_notice": "Practice problems and solutions in the workbench are generated study material designed to match the pattern. They are not claimed to be past exam questions."
    },
    "variant_drills": []
  },
  {
    "id": "pattern_pfd_form_only",
    "name": "The 'Form-Only' Partial Fraction",
    "description": "A massive rational function decomposition where solving for constants is explicitly forbidden.",
    "canonical_form_latex": "\\frac{P(x)}{(x-a)^n (x^2+bx+c)^m}",
    "identification_signal": "Denominator has high powers (e.g., cubed terms). Question text says 'Do NOT evaluate constants'.",
    "frequency": "High",
    "strategy": {
      "step_1": "Identify factors. Linear factors get constant numerators (A). Quadratic factors get linear numerators (Bx+C).",
      "step_2": "Handle repeated factors by incrementing powers (e.g., (x-1)^2 becomes A/(x-1) + B/(x-1)^2).",
      "step_3": "Write the sum of fractions. Do not perform any arithmetic to find coefficients."
    },
    "exam_references": [
      "Spring 2024 Midterm, Q4",
      "Summer 2025 Midterm, Q4",
      "Winter 2015 Midterm 1, Q2"
    ],
    "related_techniques": [
      "partial_fractions",
      "repeated_roots",
      "irreducible_quadratics"
    ],
    "workbench": {
      "flow_alignment": {
        "phase_1": {
          "name": "Recognition",
          "pass_threshold": "60% overall (40% spot-it + 60% quiz)",
          "spot_it_gate_to_quiz": ">= 50%"
        },
        "phase_2": {
          "name": "Strategy",
          "pass_threshold": "All checkpoints passed"
        },
        "phase_3": {
          "name": "Practice",
          "pass_threshold": "6 correct answers required"
        },
        "phase_4": {
          "name": "Mastery",
          "pass_threshold": "Automatic after practice"
        }
      },
      "phase_1_recognition": {
        "purpose": "Recognize when the task is to write the partial fraction form (template) only.",
        "gating": {
          "spot_it_min_percent_to_unlock_quiz": 50,
          "spot_it_weight_percent": 40,
          "quiz_weight_percent": 60,
          "pass_min_percent": 60
        },
        "flashcards": [
          {
            "front": {
              "type": "cue",
              "text": "Problem explicitly says: 'Do NOT evaluate constants' or 'Find the form only'."
            },
            "back": {
              "title": "Form-only instruction",
              "explanation": "Your job is to write the correct decomposition structure, not solve for coefficients."
            }
          },
          {
            "front": {
              "type": "cue",
              "text": "Denominator factors with repeats: (x-a)^n or (quadratic)^m."
            },
            "back": {
              "title": "Repeated factors",
              "explanation": "Each repeated factor generates a ladder of terms up to that power."
            }
          },
          {
            "front": {
              "type": "cue",
              "latex": "\\frac{P(x)}{(x-a)^n(x^2+bx+c)^m}"
            },
            "back": {
              "title": "Canonical structure",
              "explanation": "Linear factors get constant numerators; irreducible quadratics get linear numerators."
            }
          },
          {
            "front": {
              "type": "non_cue",
              "text": "Denominator is already a simple product with no repeats and the question asks for A,B values."
            },
            "back": {
              "title": "Different task",
              "explanation": "That is a full partial fraction problem, not a form-only setup task."
            }
          },
          {
            "front": {
              "type": "non_cue",
              "text": "Expression is not rational (contains trig/log)."
            },
            "back": {
              "title": "Not PFD",
              "explanation": "Partial fractions are for rational functions."
            }
          }
        ],
        "spot_it": {
          "instructions": "Decide match / not-match. Then read the explanation.",
          "items": [
            {
              "prompt_latex": "\\frac{5x+1}{x(x-1)^2}",
              "is_match": true,
              "key_cue": "Repeated linear factor.",
              "explanation": "Factors include x and a repeated linear factor (x-1)^2, so you must include A/x + B/(x-1) + C/(x-1)^2."
            },
            {
              "prompt_latex": "\\frac{x^2+3}{(x^2+1)^3}",
              "is_match": true,
              "key_cue": "Repeated quadratic factor.",
              "explanation": "Repeated irreducible quadratic: you need (Ax+B)/(x^2+1) + (Cx+D)/(x^2+1)^2 + (Ex+F)/(x^2+1)^3."
            },
            {
              "prompt_latex": "\\frac{1}{x^2+1}",
              "is_match": false,
              "key_cue": "No product to decompose.",
              "explanation": "This is already a single irreducible quadratic term; decomposition is unnecessary."
            },
            {
              "prompt_latex": "\\frac{x}{(x-2)(x^2+4)}",
              "is_match": true,
              "key_cue": "Mixed linear/quadratic factors.",
              "explanation": "One linear and one irreducible quadratic: A/(x-2) + (Bx+C)/(x^2+4)."
            },
            {
              "prompt_latex": "\\frac{x^2+1}{(x^2-1)^2}",
              "is_match": true,
              "key_cue": "Repeated linear factors after factoring.",
              "explanation": "Factor x^2-1=(x-1)(x+1), then repeat each: terms for (x-1) and (x+1) up to power 2."
            }
          ]
        },
        "recognition_quiz": {
          "instructions": "Choose the best answer. Explanations appear after each question.",
          "items": [
            {
              "question": "What numerator form do you use over an irreducible quadratic (x^2+bx+c)?",
              "choices": [
                "Bx+C",
                "A",
                "Ax^2+Bx+C",
                "No numerator"
              ],
              "answer_index": 0,
              "explanation": "A linear numerator is required because the quadratic is degree 2."
            },
            {
              "question": "If the denominator includes (x-1)^3, which terms must appear?",
              "choices": [
                "\\frac{A}{x-1}+\\frac{B}{(x-1)^2}+\\frac{C}{(x-1)^3}",
                "\\frac{A}{(x-1)^3}",
                "\\frac{Ax+B}{(x-1)^3}",
                "\\frac{A}{x-1}+\\frac{B}{(x-1)^3}"
              ],
              "answer_index": 0,
              "explanation": "Repeated linear factors produce a ladder of constant numerators for each power."
            }
          ]
        }
      },
      "phase_2_strategy": {
        "purpose": "Factor \u2192 assign correct term types \u2192 stop (form only).",
        "steps": [
          {
            "title": "Factor the denominator completely (over the reals)",
            "instruction": "Identify factors. Linear factors get constant numerators (A). Quadratic factors get linear numerators (Bx+C).",
            "why": "You cannot write the correct PFD form until you know every linear/quadratic factor and its multiplicity.",
            "how_to": [
              "Pull out any common factors like x^k first.",
              "Factor differences of squares: x^2-1=(x-1)(x+1).",
              "Keep irreducible quadratics (like x^2+1) as quadratic factors."
            ],
            "common_errors": [
              "Forgetting to factor x^2-1",
              "Missing repeated factors",
              "Treating x^2+1 as factorable over reals"
            ],
            "checkpoint": {
              "question": "Why must you factor first?",
              "answer": "Because each factor determines a specific term (or ladder of terms) in the decomposition.",
              "explanation": "Without the factor list, you cannot write the correct form."
            }
          },
          {
            "title": "Write the correct term structure for each factor and repetition",
            "instruction": "Handle repeated factors by incrementing powers (e.g., (x-1)^2 becomes A/(x-1) + B/(x-1)^2).",
            "why": "Repeated factors require separate terms for each power, and quadratics require linear numerators.",
            "how_to": [
              "For (x-a)^n: include A1/(x-a) + A2/(x-a)^2 + ... + An/(x-a)^n.",
              "For (x^2+bx+c)^m: include (B1x+C1)/(x^2+bx+c) + ... + (Bmx+Cm)/(x^2+bx+c)^m."
            ],
            "common_errors": [
              "Using Ax+B over a linear factor",
              "Skipping a power in the repeated ladder"
            ],
            "checkpoint": {
              "question": "What numerator do you place over a linear factor?",
              "answer": "A constant (like A).",
              "explanation": "Degree 0 numerator matches a degree 1 denominator factor."
            }
          },
          {
            "title": "Stop: do not solve for coefficients",
            "instruction": "Write the sum of fractions. Do not perform any arithmetic to find coefficients.",
            "why": "The task is only to produce the correct template. Solving coefficients is a different question.",
            "how_to": [
              "Write the sum of terms using distinct constants (A, B, C, ...).",
              "Do not combine terms or cross-multiply.",
              "Your final answer is the decomposition form."
            ],
            "common_errors": [
              "Accidentally starting to solve constants",
              "Combining terms into one fraction"
            ],
            "checkpoint": {
              "question": "What is the final deliverable for a 'form-only' question?",
              "answer": "A correctly structured sum of partial fractions with unknown constants.",
              "explanation": "No coefficient solving is required."
            }
          }
        ]
      },
      "phase_3_practice": {
        "purpose": "Practice writing correct decomposition templates for increasingly complex denominators.",
        "pass_rule": {
          "correct_required": 6,
          "unlock_progressive": true
        },
        "difficulty_order": [
          "Easy",
          "Medium",
          "Hard",
          "Tricky",
          "Exam-Style"
        ],
        "problem_cards": [
          {
            "id": "pfd_form_01",
            "difficulty": "Easy",
            "source": "generated_study_material",
            "task": "Write the partial fraction decomposition form only.",
            "prompt_latex": "\\frac{5x+1}{x(x-1)^2}",
            "solution": {
              "steps": [
                "Denominator factors: x and (x-1)^2 (repeated linear).",
                "Form: \\frac{A}{x}+\\frac{B}{x-1}+\\frac{C}{(x-1)^2}."
              ],
              "final_answer_latex": "\\frac{A}{x}+\\frac{B}{x-1}+\\frac{C}{(x-1)^2}",
              "verification": "Check: you included one term for x and a full ladder for (x-1)^2."
            }
          },
          {
            "id": "pfd_form_02",
            "difficulty": "Easy",
            "source": "generated_study_material",
            "task": "Write the form only.",
            "prompt_latex": "\\frac{x}{(x-2)(x^2+4)}",
            "solution": {
              "steps": [
                "Factors: (x-2) linear, (x^2+4) irreducible quadratic.",
                "Form: \\frac{A}{x-2}+\\frac{Bx+C}{x^2+4}."
              ],
              "final_answer_latex": "\\frac{A}{x-2}+\\frac{Bx+C}{x^2+4}",
              "verification": "Check: constant numerator over linear factor, linear numerator over quadratic factor."
            }
          },
          {
            "id": "pfd_form_03",
            "difficulty": "Medium",
            "source": "generated_study_material",
            "task": "Write the form only.",
            "prompt_latex": "\\frac{x^2+3}{(x^2+1)^3}",
            "solution": {
              "steps": [
                "Single irreducible quadratic repeated 3 times: (x^2+1)^3.",
                "Form: \\frac{Ax+B}{x^2+1}+\\frac{Cx+D}{(x^2+1)^2}+\\frac{Ex+F}{(x^2+1)^3}."
              ],
              "final_answer_latex": "\\frac{Ax+B}{x^2+1}+\\frac{Cx+D}{(x^2+1)^2}+\\frac{Ex+F}{(x^2+1)^3}",
              "verification": "Check: you included a linear numerator for each power from 1 to 3."
            }
          },
          {
            "id": "pfd_form_04",
            "difficulty": "Hard",
            "source": "generated_study_material",
            "task": "Factor completely and write the form only.",
            "prompt_latex": "\\frac{x^3-x+2}{x^6-x^2}",
            "solution": {
              "steps": [
                "Factor denominator: x^6-x^2=x^2(x^4-1)=x^2(x^2-1)(x^2+1)=x^2(x-1)(x+1)(x^2+1).",
                "Factors: x^2 gives A/x + B/x^2 ladder. (x-1) and (x+1) give constants. (x^2+1) gives linear numerator.",
                "Form: \\frac{A}{x}+\\frac{B}{x^2}+\\frac{C}{x-1}+\\frac{D}{x+1}+\\frac{Ex+F}{x^2+1}."
              ],
              "final_answer_latex": "\\frac{A}{x}+\\frac{B}{x^2}+\\frac{C}{x-1}+\\frac{D}{x+1}+\\frac{Ex+F}{x^2+1}",
              "verification": "Check: you included the ladder for x^2 and used Ex+F over x^2+1."
            }
          },
          {
            "id": "pfd_form_05",
            "difficulty": "Tricky",
            "source": "generated_study_material",
            "task": "Write the form only (be careful: factor first).",
            "prompt_latex": "\\frac{x^2+1}{(x^2-1)^2}",
            "solution": {
              "steps": [
                "Factor x^2-1=(x-1)(x+1). Then (x^2-1)^2=(x-1)^2(x+1)^2.",
                "Each repeated linear factor needs a ladder up to power 2:",
                "Form: \\frac{A}{x-1}+\\frac{B}{(x-1)^2}+\\frac{C}{x+1}+\\frac{D}{(x+1)^2}."
              ],
              "final_answer_latex": "\\frac{A}{x-1}+\\frac{B}{(x-1)^2}+\\frac{C}{x+1}+\\frac{D}{(x+1)^2}",
              "verification": "Check: the key is factoring first so you see both repeated linear factors."
            }
          }
        ]
      },
      "phase_4_mastery": {
        "unlock": "Automatically awarded after the Practice pass rule is met.",
        "mastery_stamp": {
          "title": "PFD Form-Only Mastered",
          "pattern_id": "pattern_pfd_form_only"
        },
        "what_mastery_means": [
          "You factor denominators correctly and quickly.",
          "You write the correct ladder for repeated factors every time.",
          "You choose the correct numerator degree (constant vs linear) based on factor type."
        ],
        "stats_shown_to_student": [
          "recognition_score_percent",
          "strategy_checkpoint_pass_rate",
          "practice_correct_count",
          "time_spent_seconds"
        ]
      },
      "generated_content_notice": "Practice problems and solutions in the workbench are generated study material designed to match the pattern. They are not claimed to be past exam questions."
    },
    "variant_drills": [
      {
        "id": "dup_pfd_form_massive",
        "type": "structural_twin",
        "question_variant_1": "\\frac{x^3-x+2}{x^6-x^2} (Winter 2014 M1, Q2)",
        "question_variant_2": "\\frac{4x^2...}{(x+1)(x^2-1)^2...} (Spring 2024, Q4)",
        "significance": "Reconfirms that 'Form Only' PFD questions rely on factoring denominators with x^2(x^4-1) or similar high-degree polynomials.",
        "action_item": "Ensure students can factor x^6 - x^2 completely.",
        "workbench_drill_plan": {
          "use_in_phase_1_spot_it": [
            {
              "prompt": "\\frac{x^3-x+2}{x^6-x^2} (Winter 2014 M1, Q2)",
              "label": "match",
              "note": "Variant A"
            },
            {
              "prompt": "\\frac{4x^2...}{(x+1)(x^2-1)^2...} (Spring 2024, Q4)",
              "label": "match",
              "note": "Variant B"
            }
          ],
          "use_in_phase_2_strategy": "Students should confirm the same rearrangement step applies to both variants before solving.",
          "use_in_phase_3_practice": "Assign one practice attempt for each variant family; correctness requires the same method plus a verification step.",
          "student_check": "After solving, substitute the solution back into the original DE to confirm it satisfies the equation."
        }
      }
    ]
  },
  {
    "id": "pattern_de_hidden_linear",
    "name": "The 'Hidden' First-Order Linear DE",
    "description": "A Linear Differential Equation disguised by a leading coefficient that must be divided out.",
    "canonical_form_latex": "x^n y' + a x^{n-1} y = f(x)",
    "identification_signal": "y' is multiplied by x or x^2. It is NOT in the standard form y' + P(x)y = Q(x).",
    "frequency": "High",
    "strategy": {
      "step_1": "Divide the entire equation by the coefficient of y' (e.g., divide by x^2).",
      "step_2": "Identify P(x) (usually simplifies to a/x).",
      "step_3": "Compute Integrating Factor I(x) = e^{\\int P(x) dx}.",
      "step_4": "Multiply standard form by I(x) and integrate."
    },
    "exam_references": [
      "Winter 2025 Midterm, Q7",
      "Summer 2025 Midterm, Q3",
      "Winter 2015 Midterm 2, Q6"
    ],
    "related_techniques": [
      "integrating_factor",
      "standard_form",
      "first_order_linear_de"
    ],
    "workbench": {
      "flow_alignment": {
        "phase_1": {
          "name": "Recognition",
          "pass_threshold": "60% overall (40% spot-it + 60% quiz)",
          "spot_it_gate_to_quiz": ">= 50%"
        },
        "phase_2": {
          "name": "Strategy",
          "pass_threshold": "All checkpoints passed"
        },
        "phase_3": {
          "name": "Practice",
          "pass_threshold": "6 correct answers required"
        },
        "phase_4": {
          "name": "Mastery",
          "pass_threshold": "Automatic after practice"
        }
      },
      "phase_1_recognition": {
        "purpose": "Recognize linear first-order DEs that need division before the integrating factor method applies.",
        "gating": {
          "spot_it_min_percent_to_unlock_quiz": 50,
          "spot_it_weight_percent": 40,
          "quiz_weight_percent": 60,
          "pass_min_percent": 60
        },
        "flashcards": [
          {
            "front": {
              "type": "cue",
              "text": "y' is multiplied by x or x^2, so the DE is not in standard form yet."
            },
            "back": {
              "title": "Hidden linear",
              "explanation": "Divide through by the coefficient of y' to reveal y' + P(x)y = Q(x)."
            }
          },
          {
            "front": {
              "type": "cue",
              "latex": "x\\,y' = y + x^2\\cos x"
            },
            "back": {
              "title": "Classic disguise",
              "explanation": "Divide by x: y' - \\frac{1}{x}y = x\\cos x (linear)."
            }
          },
          {
            "front": {
              "type": "cue",
              "latex": "I(x)=e^{\\int P(x)\\,dx}"
            },
            "back": {
              "title": "Integrating factor",
              "explanation": "Once in standard form, compute the integrating factor and integrate."
            }
          },
          {
            "front": {
              "type": "non_cue",
              "text": "Equation is y' = g(x)h(y) already."
            },
            "back": {
              "title": "Separable",
              "explanation": "If it is already a product of x-only and y-only, use separation, not integrating factor."
            }
          },
          {
            "front": {
              "type": "non_cue",
              "text": "Second-order equation appears (y'')."
            },
            "back": {
              "title": "Not first-order linear",
              "explanation": "This pattern is first-order only."
            }
          }
        ],
        "spot_it": {
          "instructions": "Decide match / not-match. Then read the explanation.",
          "items": [
            {
              "prompt_latex": "x\\,y' = y + x^2\\cos x",
              "is_match": true,
              "key_cue": "Need to divide out coefficient of y'.",
              "explanation": "Divide by x to get y' - (1/x)y = x\\cos x, which is linear."
            },
            {
              "prompt_latex": "x^2y' + 3xy = x^2",
              "is_match": true,
              "key_cue": "Standard form after division.",
              "explanation": "Divide by x^2: y' + (3/x)y = 1. Linear with P(x)=3/x."
            },
            {
              "prompt_latex": "y' = xy^2",
              "is_match": false,
              "key_cue": "Already separable.",
              "explanation": "Separable (dy/y^2 = x dx). Not a linear integrating factor problem."
            },
            {
              "prompt_latex": "x y' - y = x^2\\sin x",
              "is_match": true,
              "key_cue": "Hidden linear structure.",
              "explanation": "Divide by x: y' - (1/x)y = x\\sin x. Linear."
            },
            {
              "prompt_latex": "y' + y = \\sin x",
              "is_match": false,
              "key_cue": "Not disguised.",
              "explanation": "This is already in standard linear form; it's not 'hidden' by a leading coefficient."
            }
          ]
        },
        "recognition_quiz": {
          "instructions": "Choose the best answer. Explanations appear after each question.",
          "items": [
            {
              "question": "What is the first step when y' has a coefficient like x^n?",
              "choices": [
                "Divide the entire equation by that coefficient to isolate y'",
                "Differentiate both sides",
                "Separate variables immediately",
                "Use trig identities"
              ],
              "answer_index": 0,
              "explanation": "You must rewrite the DE in standard linear form before you can compute the integrating factor."
            },
            {
              "question": "In standard linear form y' + P(x)y = Q(x), what is the integrating factor?",
              "choices": [
                "I(x)=e^{\\int P(x)\\,dx}",
                "I(x)=\\int P(x)\\,dx",
                "I(x)=P(x)Q(x)",
                "I(x)=e^{\\int Q(x)\\,dx}"
              ],
              "answer_index": 0,
              "explanation": "This is the standard formula for the integrating factor."
            }
          ]
        }
      },
      "phase_2_strategy": {
        "purpose": "Divide \u2192 identify P(x) \u2192 integrating factor \u2192 product derivative \u2192 integrate.",
        "steps": [
          {
            "title": "Divide to isolate y'",
            "instruction": "Divide the entire equation by the coefficient of y' (e.g., divide by x^2).",
            "why": "The integrating factor method requires the standard form y' + P(x)y = Q(x). You can\u2019t identify P(x) correctly until y' stands alone.",
            "how_to": [
              "Identify the coefficient multiplying y' (often x or x^2).",
              "Divide every term in the equation by that coefficient.",
              "Simplify to the standard linear form."
            ],
            "common_errors": [
              "Dividing only one term instead of all terms",
              "Forgetting that dividing by x assumes x\u22600 (note domain)"
            ],
            "checkpoint": {
              "question": "What is the standard form you want after dividing?",
              "answer": "y'+P(x)y=Q(x)",
              "explanation": "That is the form needed to apply integrating factors."
            }
          },
          {
            "title": "Identify P(x) and Q(x)",
            "instruction": "Identify P(x) (usually simplifies to a/x).",
            "why": "Correctly identifying P(x) is the difference between an easy problem and a wrong solution.",
            "how_to": [
              "Rewrite the equation as y' + P(x)y = Q(x) exactly.",
              "P(x) is the coefficient of y. Q(x) is everything else."
            ],
            "common_errors": [
              "Mixing up signs (e.g., y' - (1/x)y)",
              "Leaving the equation in a non-standard arrangement"
            ],
            "checkpoint": {
              "question": "Where do you read P(x) from?",
              "answer": "It is the coefficient multiplying y in the standard form.",
              "explanation": "Once y' is isolated, P(x) is visible."
            }
          },
          {
            "title": "Compute the integrating factor",
            "instruction": "Compute Integrating Factor I(x) = e^{\\int P(x) dx}.",
            "why": "The integrating factor turns the left-hand side into the derivative of a product.",
            "how_to": [
              "Compute I(x)=e^{\\int P(x)\\,dx}.",
              "If P(x)=a/x, then I(x)=e^{a\\ln|x|}=|x|^a (often written x^a on x>0)."
            ],
            "common_errors": [
              "Forgetting absolute value in ln|x|",
              "Integrating P(x) incorrectly"
            ],
            "checkpoint": {
              "question": "If P(x)=3/x, what is I(x)?",
              "answer": "I(x)=|x|^3",
              "explanation": "Because e^{\\int 3/x dx}=e^{3\\ln|x|}=|x|^3."
            }
          },
          {
            "title": "Multiply, integrate, and solve for y",
            "instruction": "Multiply standard form by I(x) and integrate.",
            "why": "After multiplying by I(x), the left side becomes (I(x)y)'. Integrate both sides to solve.",
            "how_to": [
              "Multiply: I(x)y' + I(x)P(x)y = I(x)Q(x).",
              "Recognize: (I(x)y)' = I(x)Q(x).",
              "Integrate: I(x)y = \\int I(x)Q(x)\\,dx + C.",
              "Solve: y = \\frac{1}{I(x)}\\left(\\int I(x)Q(x)\\,dx + C\\right)."
            ],
            "common_errors": [
              "Not recognizing the product derivative",
              "Forgetting to divide by I(x) at the end"
            ],
            "checkpoint": {
              "question": "What does the left-hand side become after multiplying by I(x)?",
              "answer": "(I(x)y)'",
              "explanation": "That is the key trick behind integrating factors."
            }
          }
        ]
      },
      "phase_3_practice": {
        "purpose": "Practice solving disguised linear DEs cleanly and checking the result.",
        "pass_rule": {
          "correct_required": 6,
          "unlock_progressive": true
        },
        "difficulty_order": [
          "Easy",
          "Medium",
          "Hard",
          "Tricky",
          "Exam-Style"
        ],
        "problem_cards": [
          {
            "id": "linhide_01",
            "difficulty": "Easy",
            "source": "generated_study_material",
            "task": "Solve for y.",
            "prompt_latex": "x\\,y' = y + x^2\\cos x",
            "solution": {
              "steps": [
                "Divide by x (x\\ne 0): y' - \\frac{1}{x}y = x\\cos x.",
                "P(x)=-\\frac{1}{x}, so I(x)=e^{\\int -1/x\\,dx}=e^{-\\ln|x|}=\\frac{1}{|x|}. On x>0, I(x)=\\frac{1}{x}.",
                "Multiply by 1/x: \\frac{1}{x}y' - \\frac{1}{x^2}y = \\cos x.",
                "Left side is (y/x)'. So (y/x)'=\\cos x.",
                "Integrate: y/x=\\sin x + C.",
                "Final: y=x(\\sin x + C)."
              ],
              "final_answer_latex": "y=x(\\sin x + C)\\quad (x>0\\text{ assumed for }I(x)=1/x)",
              "verification": "Differentiate y/x and verify it equals cos x."
            }
          },
          {
            "id": "linhide_02",
            "difficulty": "Easy",
            "source": "generated_study_material",
            "task": "Solve for y.",
            "prompt_latex": "x^2y' + 3xy = x^2",
            "solution": {
              "steps": [
                "Divide by x^2 (x\\ne 0): y' + \\frac{3}{x}y = 1.",
                "I(x)=e^{\\int 3/x\\,dx}=e^{3\\ln|x|}=|x|^3. On x>0, I(x)=x^3.",
                "Multiply: x^3 y' + 3x^2 y = x^3.",
                "Left side is (x^3 y)'. So (x^3 y)'=x^3.",
                "Integrate: x^3 y = \\int x^3 dx + C = \\frac{x^4}{4}+C.",
                "Final: y=\\frac{x}{4}+\\frac{C}{x^3}."
              ],
              "final_answer_latex": "y=\\frac{x}{4}+\\frac{C}{x^3}",
              "verification": "Differentiate and substitute back to confirm x^2y' + 3xy = x^2."
            }
          },
          {
            "id": "linhide_03",
            "difficulty": "Medium",
            "source": "generated_study_material",
            "task": "Solve for y.",
            "prompt_latex": "2x\\,y' - 2y = x^2,\\quad x>0",
            "solution": {
              "steps": [
                "Divide by 2x: y' - \\frac{1}{x}y = \\frac{x}{2}.",
                "I(x)=e^{\\int -1/x\\,dx}=1/x.",
                "Multiply by 1/x: (y/x)' = \\frac{1}{2}.",
                "Integrate: y/x = \\frac{x}{2} + C.",
                "Final: y=\\frac{x^2}{2}+Cx."
              ],
              "final_answer_latex": "y=\\frac{x^2}{2}+Cx",
              "verification": "Differentiate y/x and verify it equals 1/2."
            }
          },
          {
            "id": "linhide_04",
            "difficulty": "Hard",
            "source": "generated_study_material",
            "task": "Solve for y.",
            "prompt_latex": "x^3y' + 2x^2y = x^5,\\quad x>0",
            "solution": {
              "steps": [
                "Divide by x^3: y' + \\frac{2}{x}y = x^2.",
                "I(x)=e^{\\int 2/x\\,dx}=x^2.",
                "Multiply by x^2: x^2y' + 2xy = x^4.",
                "Left side is (x^2y)'. So (x^2y)'=x^4.",
                "Integrate: x^2y=\\int x^4 dx + C = \\frac{x^5}{5}+C.",
                "Final: y=\\frac{x^3}{5}+\\frac{C}{x^2}."
              ],
              "final_answer_latex": "y=\\frac{x^3}{5}+\\frac{C}{x^2}",
              "verification": "Differentiate and substitute back into the original DE."
            }
          },
          {
            "id": "linhide_05",
            "difficulty": "Tricky",
            "source": "generated_study_material",
            "task": "Decide whether the 'hidden' linear pattern applies.",
            "prompt_latex": "y' + \\frac{2}{x}y = x^2",
            "solution": {
              "steps": [
                "This is already in standard linear form y' + P(x)y = Q(x).",
                "The equation is linear, but it is not hidden by a leading coefficient.",
                "You can solve immediately with integrating factor I(x)=e^{\u222B 2/x dx}=x^2."
              ],
              "final_answer_latex": "\\text{Not hidden (already standard linear form).}",
              "verification": "Quick check: is y' already isolated with coefficient 1? If yes, it is not disguised."
            }
          }
        ]
      },
      "phase_4_mastery": {
        "unlock": "Automatically awarded after the Practice pass rule is met.",
        "mastery_stamp": {
          "title": "Hidden Linear DE Mastered",
          "pattern_id": "pattern_de_hidden_linear"
        },
        "what_mastery_means": [
          "You can rewrite the DE into standard linear form reliably.",
          "You compute integrating factors correctly (especially for P(x)=a/x).",
          "You verify by differentiating the product (I(x)y)."
        ],
        "stats_shown_to_student": [
          "recognition_score_percent",
          "strategy_checkpoint_pass_rate",
          "practice_correct_count",
          "time_spent_seconds"
        ]
      },
      "generated_content_notice": "Practice problems and solutions in the workbench are generated study material designed to match the pattern. They are not claimed to be past exam questions."
    },
    "variant_drills": [
      {
        "id": "twin_hidden_linear_de_trig",
        "type": "structural_twin",
        "question_variant_1": "xy' = y + x^2 \\cos x (Winter 2016 M2, Q6)",
        "question_variant_2": "xy' = y + x^2 \\sin x (Summer 2025, Q3)",
        "significance": "The professor loves this exact structure: xy' - y = x^2 * Trig. The solution method is identical (divide by x, I(x) = 1/x).",
        "action_item": "Create a practice set toggling between sin/cos to test robustness.",
        "workbench_drill_plan": {
          "use_in_phase_1_spot_it": [
            {
              "prompt": "xy' = y + x^2 \\cos x (Winter 2016 M2, Q6)",
              "label": "match",
              "note": "Variant A"
            },
            {
              "prompt": "xy' = y + x^2 \\sin x (Summer 2025, Q3)",
              "label": "match",
              "note": "Variant B"
            }
          ],
          "use_in_phase_2_strategy": "Students should confirm the same rearrangement step applies to both variants before solving.",
          "use_in_phase_3_practice": "Assign one practice attempt for each variant family; correctness requires the same method plus a verification step.",
          "student_check": "After solving, substitute the solution back into the original DE to confirm it satisfies the equation."
        }
      }
    ]
  },
  {
    "id": "pattern_improper_stealth",
    "name": "The 'Stealth' Improper Integral",
    "description": "A definite integral with finite bounds where one bound (or a middle point) causes division by zero.",
    "canonical_form_latex": "\\int_a^b \\frac{1}{(x-c)^p} \\, dx \\quad (a \\le c \\le b)",
    "identification_signal": "Finite bounds (e.g., 0 to 2). Function is undefined at a bound or in between.",
    "frequency": "Medium",
    "strategy": {
      "step_1": "Check Domain: Plug in bounds to denominator. If 0, it is Improper.",
      "step_2": "Split the integral at the singularity c.",
      "step_3": "Replace singularity with a limit variable (t -> c) and integrate."
    },
    "exam_references": [
      "Spring 2024 Midterm, Q6",
      "Summer 2025 Midterm, Q6",
      "Winter 2015 Midterm 1, Q6"
    ],
    "related_techniques": [
      "improper_integral_limit",
      "limit_evaluation"
    ],
    "workbench": {
      "flow_alignment": {
        "phase_1": {
          "name": "Recognition",
          "pass_threshold": "60% overall (40% spot-it + 60% quiz)",
          "spot_it_gate_to_quiz": ">= 50%"
        },
        "phase_2": {
          "name": "Strategy",
          "pass_threshold": "All checkpoints passed"
        },
        "phase_3": {
          "name": "Practice",
          "pass_threshold": "6 correct answers required"
        },
        "phase_4": {
          "name": "Mastery",
          "pass_threshold": "Automatic after practice"
        }
      },
      "phase_1_recognition": {
        "purpose": "Recognize improper integrals hidden inside finite bounds by domain issues (division by zero, etc.).",
        "gating": {
          "spot_it_min_percent_to_unlock_quiz": 50,
          "spot_it_weight_percent": 40,
          "quiz_weight_percent": 60,
          "pass_min_percent": 60
        },
        "flashcards": [
          {
            "front": {
              "type": "cue",
              "text": "Bounds are finite, but the denominator becomes 0 at an endpoint or inside the interval."
            },
            "back": {
              "title": "Hidden singularity",
              "explanation": "Even with finite bounds, division by zero makes the integral improper."
            }
          },
          {
            "front": {
              "type": "cue",
              "latex": "\\int_a^b \\frac{1}{(x-c)^p}\\,dx\\ (a\\le c\\le b)"
            },
            "back": {
              "title": "Canonical structure",
              "explanation": "You must split at x=c and use limits."
            }
          },
          {
            "front": {
              "type": "cue",
              "text": "Always check the domain before integrating."
            },
            "back": {
              "title": "Domain-first habit",
              "explanation": "Plug endpoints into the denominator and also check for interior zeros."
            }
          },
          {
            "front": {
              "type": "non_cue",
              "text": "Integrand is continuous on [a,b]."
            },
            "back": {
              "title": "Proper integral",
              "explanation": "No discontinuity means no improper setup is needed."
            }
          },
          {
            "front": {
              "type": "non_cue",
              "text": "The only issue is at infinity."
            },
            "back": {
              "title": "Different improper type",
              "explanation": "That is an infinite bound improper integral, not a stealth finite-bound one."
            }
          }
        ],
        "spot_it": {
          "instructions": "Decide match / not-match. Then read the explanation.",
          "items": [
            {
              "prompt_latex": "\\int_0^2 \\frac{1}{(x-1)^2}\\,dx",
              "is_match": true,
              "key_cue": "Interior singularity at x=1.",
              "explanation": "Denominator is 0 at x=1 inside the interval. Must split at 1 and use limits."
            },
            {
              "prompt_latex": "\\int_0^1 \\frac{1}{\\sqrt{x}}\\,dx",
              "is_match": true,
              "key_cue": "Endpoint singularity.",
              "explanation": "Denominator is 0 at x=0 endpoint. Improper at the lower bound."
            },
            {
              "prompt_latex": "\\int_0^1 (x^2+1)\\,dx",
              "is_match": false,
              "key_cue": "No singularity.",
              "explanation": "Integrand is continuous on [0,1]. Proper integral."
            },
            {
              "prompt_latex": "\\int_{-1}^{1} \\frac{1}{x}\\,dx",
              "is_match": true,
              "key_cue": "Interior singularity at 0.",
              "explanation": "Singularity at x=0 inside the interval. Must split and treat as two limits."
            },
            {
              "prompt_latex": "\\int_0^2 \\frac{1}{x+1}\\,dx",
              "is_match": false,
              "key_cue": "No zero in denominator on the interval.",
              "explanation": "Denominator never hits 0 on [0,2]. Proper integral."
            }
          ]
        },
        "recognition_quiz": {
          "instructions": "Choose the best answer. Explanations appear after each question.",
          "items": [
            {
              "question": "What is the first thing you should do for a definite integral with a rational-looking integrand?",
              "choices": [
                "Check where the integrand is undefined on the interval",
                "Immediately apply the power rule",
                "Cancel terms at x=0 automatically",
                "Assume it is proper because bounds are finite"
              ],
              "answer_index": 0,
              "explanation": "Improperness comes from discontinuities, not from whether bounds look finite."
            },
            {
              "question": "If the integrand has a singularity at x=c inside [a,b], what must you do?",
              "choices": [
                "Split the integral at c and use limits on both sides",
                "Ignore it if it is in the middle",
                "Replace c with 0",
                "Differentiate instead"
              ],
              "answer_index": 0,
              "explanation": "That is the definition of handling an interior improper integral."
            }
          ]
        }
      },
      "phase_2_strategy": {
        "purpose": "Domain check \u2192 split \u2192 limits \u2192 evaluate and test convergence.",
        "steps": [
          {
            "title": "Check the domain (find where the integrand is undefined)",
            "instruction": "Check Domain: Plug in bounds to denominator. If 0, it is Improper.",
            "why": "You must locate singularities before you can write the correct improper setup.",
            "how_to": [
              "Look for zeros of denominators and invalid inputs for roots/logs.",
              "Test endpoints and solve for interior points where the denominator is 0."
            ],
            "common_errors": [
              "Only checking endpoints and missing an interior singularity",
              "Assuming cancellation without justification"
            ],
            "checkpoint": {
              "question": "Why is domain checking required?",
              "answer": "Because a single discontinuity turns a finite-bound integral into an improper one.",
              "explanation": "Improper integrals are about discontinuities."
            }
          },
          {
            "title": "Split at the singularity",
            "instruction": "Split the integral at the singularity c.",
            "why": "An interior discontinuity requires two separate integrals, each with its own limit.",
            "how_to": [
              "If c is inside (a,b), write \\int_a^b = \\int_a^c + \\int_c^b.",
              "Each piece is evaluated with a one-sided limit."
            ],
            "common_errors": [
              "Forgetting one side of the split",
              "Using a two-sided limit (incorrect for integrals)"
            ],
            "checkpoint": {
              "question": "How do you split \u222B_a^b f(x) dx at x=c?",
              "answer": "\\int_a^c f(x)\\,dx+\\int_c^b f(x)\\,dx",
              "explanation": "Then each piece gets its own one-sided limit."
            }
          },
          {
            "title": "Replace the singular bound with a limit and evaluate",
            "instruction": "Replace singularity with a limit variable (t -> c) and integrate.",
            "why": "Improper integrals are defined by limits. Convergence depends on whether the limit exists (finite).",
            "how_to": [
              "For \\int_a^c: use \\lim_{t\\to c^-}\\int_a^t f(x)\\,dx.",
              "For \\int_c^b: use \\lim_{t\\to c^+}\\int_t^b f(x)\\,dx.",
              "Compute antiderivatives normally, then take the limits."
            ],
            "common_errors": [
              "Plugging in x=c directly",
              "Assuming convergence without checking the limit"
            ],
            "checkpoint": {
              "question": "What does it mean if one of the limits is infinite?",
              "answer": "The improper integral diverges.",
              "explanation": "Both one-sided limits must exist and be finite for convergence."
            }
          }
        ]
      },
      "phase_3_practice": {
        "purpose": "Practice spotting hidden singularities and handling limits correctly.",
        "pass_rule": {
          "correct_required": 6,
          "unlock_progressive": true
        },
        "difficulty_order": [
          "Easy",
          "Medium",
          "Hard",
          "Tricky",
          "Exam-Style"
        ],
        "problem_cards": [
          {
            "id": "stealth_01",
            "difficulty": "Easy",
            "source": "generated_study_material",
            "task": "Determine convergence and evaluate if it converges.",
            "prompt_latex": "\\int_0^1 \\frac{1}{\\sqrt{x}}\\,dx",
            "solution": {
              "steps": [
                "The integrand is undefined at x=0, so the integral is improper.",
                "Rewrite as a limit: \\lim_{t\\to 0^+}\\int_t^1 x^{-1/2}\\,dx.",
                "Antiderivative: \\int x^{-1/2}dx = 2x^{1/2}.",
                "Evaluate: \\lim_{t\\to 0^+}\\left(2\\sqrt{1}-2\\sqrt{t}\\right)=2."
              ],
              "final_answer_latex": "2",
              "verification": "Check: the limit exists (finite), so it converges."
            }
          },
          {
            "id": "stealth_02",
            "difficulty": "Easy",
            "source": "generated_study_material",
            "task": "Determine convergence.",
            "prompt_latex": "\\int_0^1 \\frac{1}{x}\\,dx",
            "solution": {
              "steps": [
                "Improper at x=0.",
                "Limit form: \\lim_{t\\to 0^+}\\int_t^1 \\frac{1}{x}\\,dx = \\lim_{t\\to 0^+}[\\ln x]_t^1.",
                "= \\lim_{t\\to 0^+}(0-\\ln t)=\\infty.",
                "Therefore the integral diverges."
              ],
              "final_answer_latex": "\\text{Diverges}",
              "verification": "The log term blows up as t\u21920+."
            }
          },
          {
            "id": "stealth_03",
            "difficulty": "Medium",
            "source": "generated_study_material",
            "task": "Determine convergence and evaluate.",
            "prompt_latex": "\\int_0^2 \\frac{1}{(x-1)^{1/2}}\\,dx",
            "solution": {
              "steps": [
                "Singularity at x=1 inside the interval, so split: \u222B_0^1 + \u222B_1^2.",
                "\\int_0^1 \\frac{1}{(x-1)^{1/2}}dx is not real-valued because (x-1)<0 on (0,1).",
                "Conclusion: as a real improper integral on [0,2], this integral is not defined (the integrand is not real on part of the interval)."
              ],
              "final_answer_latex": "\\text{Not defined as a real integral on }[0,2]\\text{ (integrand not real on }(0,1)\\text{).}",
              "verification": "Domain check: (x-1) must be \u22650 for a real square root, which fails for x<1."
            }
          },
          {
            "id": "stealth_04",
            "difficulty": "Hard",
            "source": "generated_study_material",
            "task": "Determine for which p the integral converges (real-valued), and explain.",
            "prompt_latex": "\\int_0^2 \\frac{1}{(x-1)^p}\\,dx\\quad (p>0)",
            "solution": {
              "steps": [
                "The singularity is at x=1 (interior). Split: \u222B_0^1 + \u222B_1^2.",
                "Near x=1, the integrand behaves like 1/|x-1|^p.",
                "A standard result: \u222B 1/|x-c|^p converges near x=c iff p<1.",
                "So this integral converges (as an improper integral) exactly when 0<p<1.",
                "If p\u22651, at least one one-sided limit diverges to infinity."
              ],
              "final_answer_latex": "\\text{Converges iff }0<p<1",
              "verification": "Key check: p<1 gives an integrable singularity; p\u22651 gives a non-integrable blow-up."
            }
          },
          {
            "id": "stealth_05",
            "difficulty": "Tricky",
            "source": "generated_study_material",
            "task": "Explain why this integral is improper and what happens when you evaluate the limits.",
            "prompt_latex": "\\int_{-1}^{1} \\frac{1}{x}\\,dx",
            "solution": {
              "steps": [
                "There is a singularity at x=0 inside the interval, so you must split: \u222B_{-1}^0 + \u222B_0^1, each as a one-sided limit.",
                "Left side: \\lim_{t\\to 0^-}\\int_{-1}^{t}\\frac{1}{x}dx=\\lim_{t\\to 0^-}(\\ln|t|-\\ln 1)=-\\infty.",
                "Right side: \\lim_{t\\to 0^+}\\int_{t}^{1}\\frac{1}{x}dx=\\lim_{t\\to 0^+}(0-\\ln t)=+\\infty.",
                "Since the one-sided integrals diverge, the improper integral diverges."
              ],
              "final_answer_latex": "\\text{Diverges (one-sided limits are infinite).}",
              "verification": "Correct method check: you must split and use one-sided limits, not a single symmetric limit."
            }
          }
        ]
      },
      "phase_4_mastery": {
        "unlock": "Automatically awarded after the Practice pass rule is met.",
        "mastery_stamp": {
          "title": "Stealth Improper Integral Mastered",
          "pattern_id": "pattern_improper_stealth"
        },
        "what_mastery_means": [
          "You always domain-check before integrating.",
          "You split correctly at interior singularities and use one-sided limits.",
          "You can decide convergence by analyzing the blow-up power."
        ],
        "stats_shown_to_student": [
          "recognition_score_percent",
          "strategy_checkpoint_pass_rate",
          "practice_correct_count",
          "time_spent_seconds"
        ]
      },
      "generated_content_notice": "Practice problems and solutions in the workbench are generated study material designed to match the pattern. They are not claimed to be past exam questions."
    },
    "variant_drills": []
  },
  {
    "id": "pattern_trig_reduction",
    "name": "The 'Reduction' Trig Integral",
    "description": "Integrals of high powers of tangent or secant requiring identity manipulation.",
    "canonical_form_latex": "\\int \\tan^4(x) \\, dx",
    "identification_signal": "Even power of tangent (tan^4) or odd tangent with secant.",
    "frequency": "Medium",
    "strategy": {
      "step_1": "Peel off a \\tan^2(x) factor.",
      "step_2": "Convert it using identity: \\tan^2(x) = \\sec^2(x) - 1.",
      "step_3": "Distribute and integrate. The \\sec^2 part is easy (u-sub). The remaining \\tan^2 part repeats the process."
    },
    "exam_references": [
      "Winter 2016 Midterm 1, Q1",
      "Winter 2025 Midterm, Q2"
    ],
    "related_techniques": [
      "trig_identity",
      "power_reduction",
      "u_substitution"
    ],
    "workbench": {
      "flow_alignment": {
        "phase_1": {
          "name": "Recognition",
          "pass_threshold": "60% overall (40% spot-it + 60% quiz)",
          "spot_it_gate_to_quiz": ">= 50%"
        },
        "phase_2": {
          "name": "Strategy",
          "pass_threshold": "All checkpoints passed"
        },
        "phase_3": {
          "name": "Practice",
          "pass_threshold": "6 correct answers required"
        },
        "phase_4": {
          "name": "Mastery",
          "pass_threshold": "Automatic after practice"
        }
      },
      "phase_1_recognition": {
        "purpose": "Recognize integrals of tan/sec powers that require reduction via tan^2=sec^2-1.",
        "gating": {
          "spot_it_min_percent_to_unlock_quiz": 50,
          "spot_it_weight_percent": 40,
          "quiz_weight_percent": 60,
          "pass_min_percent": 60
        },
        "flashcards": [
          {
            "front": {
              "type": "cue",
              "text": "High even powers of tan(x) (e.g., tan^4, tan^6)."
            },
            "back": {
              "title": "Use tan^2 = sec^2 - 1",
              "explanation": "Peel off tan^2 and rewrite it using sec^2-1 so you can integrate via u=tan x."
            }
          },
          {
            "front": {
              "type": "cue",
              "latex": "\\tan^2(x)=\\sec^2(x)-1"
            },
            "back": {
              "title": "Key identity",
              "explanation": "This identity is the engine of the reduction method."
            }
          },
          {
            "front": {
              "type": "cue",
              "latex": "\\int \\tan^{2n}(x)\\,dx"
            },
            "back": {
              "title": "Canonical family",
              "explanation": "Rewrite in sec^2 and use u=tan x for the sec^2 dx pieces."
            }
          },
          {
            "front": {
              "type": "non_cue",
              "text": "Integral is sin^m(x)cos^n(x)."
            },
            "back": {
              "title": "Different trig power pattern",
              "explanation": "Those are handled by parity rules and Pythagorean identities, not tan reduction."
            }
          },
          {
            "front": {
              "type": "non_cue",
              "text": "Integral is just tan(x)."
            },
            "back": {
              "title": "Too simple",
              "explanation": "Use ln|sec x| directly; no reduction needed."
            }
          }
        ],
        "spot_it": {
          "instructions": "Decide match / not-match. Then read the explanation.",
          "items": [
            {
              "prompt_latex": "\\int \\tan^4(x)\\,dx",
              "is_match": true,
              "key_cue": "Even tan power.",
              "explanation": "Even power of tan. Use tan^2=sec^2-1 and reduce."
            },
            {
              "prompt_latex": "\\int \\tan^3(x)\\sec^2(x)\\,dx",
              "is_match": true,
              "key_cue": "u-sub with tan.",
              "explanation": "Odd tan with a sec^2 factor suggests u=tan x directly."
            },
            {
              "prompt_latex": "\\int \\sin^4(x)\\,dx",
              "is_match": false,
              "key_cue": "Not tan/sec structure.",
              "explanation": "This is a sin power integral; use half-angle identities."
            },
            {
              "prompt_latex": "\\int \\tan(x)\\,dx",
              "is_match": false,
              "key_cue": "No high power.",
              "explanation": "Too simple; use -ln|cos x| or ln|sec x|, not a reduction loop."
            },
            {
              "prompt_latex": "\\int \\tan^6(x)\\,dx",
              "is_match": true,
              "key_cue": "Even tan power.",
              "explanation": "High even power of tan; rewrite (sec^2-1)^3 and integrate."
            }
          ]
        },
        "recognition_quiz": {
          "instructions": "Choose the best answer. Explanations appear after each question.",
          "items": [
            {
              "question": "What identity drives the tan reduction method?",
              "choices": [
                "\\tan^2(x)=\\sec^2(x)-1",
                "\\sin^2(x)+\\cos^2(x)=2",
                "\\sec^2(x)=\\sin^2(x)",
                "\\tan(x)=\\sin(x)+\\cos(x)"
              ],
              "answer_index": 0,
              "explanation": "Replacing tan^2 with sec^2-1 creates integrals with sec^2 dx, which is perfect for u=tan x."
            },
            {
              "question": "Why is sec^2(x) useful here?",
              "choices": [
                "Because d/dx[tan(x)] = sec^2(x), enabling u-substitution",
                "Because it always equals 1",
                "Because it cancels all trig functions",
                "Because it makes the integral improper"
              ],
              "answer_index": 0,
              "explanation": "If you can create a sec^2(x)dx factor, u=tan(x) becomes automatic."
            }
          ]
        }
      },
      "phase_2_strategy": {
        "purpose": "Peel tan^2 \u2192 use identity \u2192 create sec^2 dx \u2192 u=tan substitution.",
        "steps": [
          {
            "title": "Peel off a tan^2 factor",
            "instruction": "Peel off a \\tan^2(x) factor.",
            "why": "Separating one tan^2 lets you apply the identity and create a sec^2 factor for substitution.",
            "how_to": [
              "Example: \\tan^4 x = \\tan^2 x \\cdot \\tan^2 x.",
              "Keep one tan^2 aside and convert the other using tan^2=sec^2-1."
            ],
            "common_errors": [
              "Peeling off the wrong power (losing track of exponents)",
              "Converting tan^2 incorrectly"
            ],
            "checkpoint": {
              "question": "What is the main goal of peeling off tan^2?",
              "answer": "To convert it to sec^2-1 and create a sec^2 dx factor.",
              "explanation": "That sets up a u=tan substitution."
            }
          },
          {
            "title": "Convert tan^2 using tan^2 = sec^2 - 1",
            "instruction": "Convert it using identity: \\tan^2(x) = \\sec^2(x) - 1.",
            "why": "This replacement reduces the power and creates integrals with sec^2(x).",
            "how_to": [
              "Replace \\tan^2(x) with \\sec^2(x)-1.",
              "Distribute and simplify; you will get terms like tan^{k}(x)sec^2(x) and tan^{k}(x)."
            ],
            "common_errors": [
              "Forgetting parentheses when expanding",
              "Dropping the '-1' term"
            ],
            "checkpoint": {
              "question": "What does tan^2 become?",
              "answer": "\\sec^2(x)-1",
              "explanation": "That is the Pythagorean identity in tan/sec form."
            }
          },
          {
            "title": "Distribute and integrate (use u=tan x for sec^2 dx terms)",
            "instruction": "Distribute and integrate. The \\sec^2 part is easy (u-sub). The remaining \\tan^2 part repeats the process.",
            "why": "Every time you see tan^n(x)sec^2(x)dx, u=tan x turns it into a polynomial integral.",
            "how_to": [
              "When you have \\int \\tan^n(x)\\sec^2(x)\\,dx, let u=\\tan(x), du=\\sec^2(x)\\,dx.",
              "Integrate the resulting polynomial in u, then substitute back.",
              "For remaining tan^n terms, repeat the reduction as needed."
            ],
            "common_errors": [
              "Not using u=tan x when sec^2 dx is present",
              "Integrating tan^n directly without reduction"
            ],
            "checkpoint": {
              "question": "What substitution matches sec^2(x)dx?",
              "answer": "u=\\tan(x)",
              "explanation": "Because du = sec^2(x) dx."
            }
          }
        ]
      },
      "phase_3_practice": {
        "purpose": "Practice reduction and u-sub until it becomes routine.",
        "pass_rule": {
          "correct_required": 6,
          "unlock_progressive": true
        },
        "difficulty_order": [
          "Easy",
          "Medium",
          "Hard",
          "Tricky",
          "Exam-Style"
        ],
        "problem_cards": [
          {
            "id": "tanred_01",
            "difficulty": "Easy",
            "source": "generated_study_material",
            "task": "Compute the integral.",
            "prompt_latex": "\\int \\tan^4(x)\\,dx",
            "solution": {
              "steps": [
                "\\tan^4 x = (\\tan^2 x)^2 = (\\sec^2 x - 1)^2.",
                "Expand: (\\sec^2 x - 1)^2 = \\sec^4 x - 2\\sec^2 x + 1.",
                "Integrate term-by-term: \\int \\sec^4 x\\,dx - 2\\int \\sec^2 x\\,dx + \\int 1\\,dx.",
                "For \\int \\sec^4 x dx: write \\sec^4 x = (1+\\tan^2 x)\\sec^2 x. Let u=\\tan x, du=\\sec^2 x dx.",
                "\\int (1+u^2)\\,du = u + \\frac{u^3}{3} = \\tan x + \\frac{\\tan^3 x}{3}.",
                "\\int \\sec^2 x dx = \\tan x. So final: x + \\frac{\\tan^3 x}{3} - \\tan x + C."
              ],
              "final_answer_latex": "x+\\frac{\\tan^3 x}{3}-\\tan x + C",
              "verification": "Differentiate and simplify; you should get tan^4 x."
            }
          },
          {
            "id": "tanred_02",
            "difficulty": "Medium",
            "source": "generated_study_material",
            "task": "Compute the integral.",
            "prompt_latex": "\\int \\tan^6(x)\\,dx",
            "solution": {
              "steps": [
                "\\tan^6 x = (\\sec^2 x - 1)^3 = \\sec^6 x - 3\\sec^4 x + 3\\sec^2 x - 1.",
                "Integrate each term.",
                "\\int \\sec^6 x dx = \\int (1+\\tan^2 x)^2 \\sec^2 x dx. Let u=\\tan x.",
                "Then \\int (1+2u^2+u^4)du = u + \\frac{2u^3}{3} + \\frac{u^5}{5}.",
                "\\int \\sec^4 x dx = \\tan x + \\frac{\\tan^3 x}{3} (from the previous idea).",
                "\\int \\sec^2 x dx = \\tan x, \\int 1 dx = x.",
                "Combine: (\\tan x + \\frac{2}{3}\\tan^3 x + \\frac{1}{5}\\tan^5 x) - 3(\\tan x + \\frac{1}{3}\\tan^3 x) + 3\\tan x - x + C.",
                "Simplify: \\frac{1}{5}\\tan^5 x - \\frac{1}{3}\\tan^3 x + \\tan x - x + C."
              ],
              "final_answer_latex": "\\frac{\\tan^5 x}{5}-\\frac{\\tan^3 x}{3}+\\tan x - x + C",
              "verification": "Differentiate to confirm the integrand tan^6 x."
            }
          },
          {
            "id": "tanred_03",
            "difficulty": "Medium",
            "source": "generated_study_material",
            "task": "Compute the integral.",
            "prompt_latex": "\\int \\tan^3(x)\\sec^2(x)\\,dx",
            "solution": {
              "steps": [
                "Let u=\\tan x. Then du=\\sec^2 x\\,dx.",
                "Integral becomes \\int u^3\\,du = \\frac{u^4}{4}+C.",
                "Substitute back: \\frac{\\tan^4 x}{4}+C."
              ],
              "final_answer_latex": "\\frac{\\tan^4 x}{4}+C",
              "verification": "Differentiate: d/dx[tan^4 x /4] = tan^3 x\xB7sec^2 x."
            }
          },
          {
            "id": "tanred_04",
            "difficulty": "Hard",
            "source": "generated_study_material",
            "task": "Compute the integral.",
            "prompt_latex": "\\int \\tan^4(x)\\sec^2(x)\\,dx",
            "solution": {
              "steps": [
                "Let u=\\tan x, du=\\sec^2 x\\,dx.",
                "Integral becomes \\int u^4 du = \\frac{u^5}{5}+C.",
                "Substitute back: \\frac{\\tan^5 x}{5}+C."
              ],
              "final_answer_latex": "\\frac{\\tan^5 x}{5}+C",
              "verification": "Differentiate to check."
            }
          },
          {
            "id": "tanred_05",
            "difficulty": "Tricky",
            "source": "generated_study_material",
            "task": "Decide whether the tan-reduction pattern applies.",
            "prompt_latex": "\\int \\sin^4(x)\\,dx",
            "solution": {
              "steps": [
                "This is a sine power integral, not a tan power integral.",
                "Use power-reduction (half-angle) identities for sin^4 instead.",
                "Conclusion: tan-reduction pattern does not apply."
              ],
              "final_answer_latex": "\\text{Pattern does not apply (not a tan/sec power integral).}",
              "verification": "Quick check: the method is triggered by tan and sec powers, especially tan^{even}."
            }
          }
        ]
      },
      "phase_4_mastery": {
        "unlock": "Automatically awarded after the Practice pass rule is met.",
        "mastery_stamp": {
          "title": "Tangent Reduction Mastered",
          "pattern_id": "pattern_trig_reduction"
        },
        "what_mastery_means": [
          "You can rewrite tan^{even} using (sec^2-1) cleanly.",
          "You recognize when u=tan x is immediate because sec^2 x dx appears.",
          "You can verify answers by differentiation quickly."
        ],
        "stats_shown_to_student": [
          "recognition_score_percent",
          "strategy_checkpoint_pass_rate",
          "practice_correct_count",
          "time_spent_seconds"
        ]
      },
      "generated_content_notice": "Practice problems and solutions in the workbench are generated study material designed to match the pattern. They are not claimed to be past exam questions."
    },
    "variant_drills": []
  },
  {
    "id": "pattern_improper_comparison",
    "name": "Comparison Test with Sine Squared",
    "description": "An improper integral testing convergence using the bounds of sine.",
    "canonical_form_latex": "\\int_1^{\\infty} \\frac{\\dots + \\sin^2(x)}{x^p} \\, dx",
    "identification_signal": "Improper integral with sin^2(x) or cos^2(x) added to a polynomial.",
    "frequency": "Medium",
    "strategy": {
      "step_1": "State the bounds: 0 \\le \\sin^2(x) \\le 1.",
      "step_2": "Build inequality: numerator \\le constant + 1.",
      "step_3": "Compare to a p-integral (1/x^p). If p > 1, it converges."
    },
    "exam_references": [
      "Spring 2024 Midterm, Q5",
      "Summer 2025 Midterm, Q5"
    ],
    "related_techniques": [
      "comparison_test",
      "p_integrals",
      "sine_bounds"
    ],
    "workbench": {
      "flow_alignment": {
        "phase_1": {
          "name": "Recognition",
          "pass_threshold": "60% overall (40% spot-it + 60% quiz)",
          "spot_it_gate_to_quiz": ">= 50%"
        },
        "phase_2": {
          "name": "Strategy",
          "pass_threshold": "All checkpoints passed"
        },
        "phase_3": {
          "name": "Practice",
          "pass_threshold": "6 correct answers required"
        },
        "phase_4": {
          "name": "Mastery",
          "pass_threshold": "Automatic after practice"
        }
      },
      "phase_1_recognition": {
        "purpose": "Recognize when a bounded trig term can be replaced by constants to run a comparison test.",
        "gating": {
          "spot_it_min_percent_to_unlock_quiz": 50,
          "spot_it_weight_percent": 40,
          "quiz_weight_percent": 60,
          "pass_min_percent": 60
        },
        "flashcards": [
          {
            "front": {
              "type": "cue",
              "text": "Improper integral to \u221E with sin^2(x) or cos^2(x) added to a bounded expression."
            },
            "back": {
              "title": "Bounded oscillation",
              "explanation": "Use 0 \u2264 sin^2(x) \u2264 1 to compare the integrand to a simpler p-integral."
            }
          },
          {
            "front": {
              "type": "cue",
              "latex": "0\\le \\sin^2(x)\\le 1"
            },
            "back": {
              "title": "Key inequality",
              "explanation": "This bound lets you squeeze the integrand between two p-integrals."
            }
          },
          {
            "front": {
              "type": "cue",
              "latex": "\\int_1^{\\infty}\\frac{c+\\sin^2(x)}{x^p}\\,dx"
            },
            "back": {
              "title": "Canonical structure",
              "explanation": "Replace the numerator with constants using bounds, then apply the p-test."
            }
          },
          {
            "front": {
              "type": "non_cue",
              "text": "The oscillation is sin(1/x) near 0."
            },
            "back": {
              "title": "Different improper location",
              "explanation": "That requires a near-0 analysis, not a tail comparison at infinity."
            }
          },
          {
            "front": {
              "type": "non_cue",
              "text": "The integral is proper (finite bounds, continuous integrand)."
            },
            "back": {
              "title": "Not needed",
              "explanation": "No comparison test is required if it is proper."
            }
          }
        ],
        "spot_it": {
          "instructions": "Decide match / not-match. Then read the explanation.",
          "items": [
            {
              "prompt_latex": "\\int_1^{\\infty}\\frac{3+\\sin^2(x)}{x^2}\\,dx",
              "is_match": true,
              "key_cue": "Tail integral with bounded numerator.",
              "explanation": "Bound numerator between 3 and 4; compare to 1/x^2 (convergent)."
            },
            {
              "prompt_latex": "\\int_1^{\\infty}\\frac{1+\\cos^2(x)}{x}\\,dx",
              "is_match": true,
              "key_cue": "Lower bound causes divergence.",
              "explanation": "Numerator \u22651, so integrand \u2265 1/x; diverges like the harmonic integral."
            },
            {
              "prompt_latex": "\\int_0^{1}\\frac{3+\\sin^2(x)}{x^2}\\,dx",
              "is_match": false,
              "key_cue": "Improper at 0, not \u221E.",
              "explanation": "Improper at 0 with 1/x^2 blow-up; different analysis."
            },
            {
              "prompt_latex": "\\int_1^{\\infty}\\sin^2(x)\\,dx",
              "is_match": false,
              "key_cue": "Missing decay factor.",
              "explanation": "No 1/x^p decay. This does not converge (the area does not shrink)."
            },
            {
              "prompt_latex": "\\int_1^{\\infty}\\frac{\\sin^2(x)}{x^{3/2}}\\,dx",
              "is_match": true,
              "key_cue": "Use upper bound and p-test.",
              "explanation": "0\u2264sin^2\u22641, compare to 1/x^{3/2} which converges."
            }
          ]
        },
        "recognition_quiz": {
          "instructions": "Choose the best answer. Explanations appear after each question.",
          "items": [
            {
              "question": "Which inequality is most useful for sin^2(x) in comparison tests?",
              "choices": [
                "0\\le \\sin^2(x)\\le 1",
                "\\sin^2(x)\\ge 1",
                "\\sin^2(x)=x^2",
                "\\sin^2(x)\\le 0"
              ],
              "answer_index": 0,
              "explanation": "sin^2 is always between 0 and 1."
            },
            {
              "question": "For \u222B_1^\u221E (c+\\sin^2 x)/x^p dx with c>0, what determines convergence?",
              "choices": [
                "The value of p via the p-test",
                "The frequency of the sine wave",
                "Whether sin^2 is periodic",
                "Whether c is an integer"
              ],
              "answer_index": 0,
              "explanation": "Because the numerator is bounded above and below by constants, the behavior is controlled by 1/x^p."
            }
          ]
        }
      },
      "phase_2_strategy": {
        "purpose": "Bound trig term \u2192 bound integrand \u2192 compare to p-integral.",
        "steps": [
          {
            "title": "Write the bounding inequality for the trig term",
            "instruction": "State the bounds: 0 \\le \\sin^2(x) \\le 1.",
            "why": "Bounds convert the complicated numerator into constants you can compare against.",
            "how_to": [
              "Use 0\\le \\sin^2(x)\\le 1 (or 0\\le \\cos^2(x)\\le 1)."
            ],
            "common_errors": [
              "Using -1 \u2264 sin \u2264 1 instead of bounds on sin^2",
              "Forgetting that sin^2 is nonnegative"
            ],
            "checkpoint": {
              "question": "What is the tight basic bound for sin^2(x)?",
              "answer": "0\\le \\sin^2(x)\\le 1",
              "explanation": "Squaring makes it nonnegative and at most 1."
            }
          },
          {
            "title": "Build an inequality for the whole integrand",
            "instruction": "Build inequality: numerator \\le constant + 1.",
            "why": "Once the numerator is bounded by constants, you can compare to a p-integral.",
            "how_to": [
              "If numerator is c+\\sin^2(x), then c \\le c+\\sin^2(x)\\le c+1.",
              "Divide by x^p (positive for x\u22651): \\frac{c}{x^p}\\le \\frac{c+\\sin^2(x)}{x^p}\\le \\frac{c+1}{x^p}."
            ],
            "common_errors": [
              "Bounding incorrectly (e.g., using c-1)",
              "Forgetting x^p>0 on [1,\u221E)"
            ],
            "checkpoint": {
              "question": "Why can you divide the inequality by x^p?",
              "answer": "Because x^p>0 for x\u22651, so inequality direction is preserved.",
              "explanation": "Positivity matters in inequality manipulations."
            }
          },
          {
            "title": "Compare to the p-integral and conclude",
            "instruction": "Compare to a p-integral (1/x^p). If p > 1, it converges.",
            "why": "The p-test decides convergence of \u222B_1^\u221E 1/x^p dx.",
            "how_to": [
              "\\int_1^{\\infty}\\frac{1}{x^p}dx converges iff p>1.",
              "If the integrand is squeezed between constant multiples of 1/x^p, it has the same convergence behavior."
            ],
            "common_errors": [
              "Mixing up the p-test threshold",
              "Using comparison without a valid inequality"
            ],
            "checkpoint": {
              "question": "When does \u222B_1^\u221E 1/x^p dx converge?",
              "answer": "p>1",
              "explanation": "That is the standard p-test result."
            }
          }
        ]
      },
      "phase_3_practice": {
        "purpose": "Practice convergence decisions using clean inequalities and the p-test.",
        "pass_rule": {
          "correct_required": 6,
          "unlock_progressive": true
        },
        "difficulty_order": [
          "Easy",
          "Medium",
          "Hard",
          "Tricky",
          "Exam-Style"
        ],
        "problem_cards": [
          {
            "id": "comp_01",
            "difficulty": "Easy",
            "source": "generated_study_material",
            "task": "Decide whether it converges.",
            "prompt_latex": "\\int_1^{\\infty}\\frac{3+\\sin^2(x)}{x^2}\\,dx",
            "solution": {
              "steps": [
                "Use 0\\le\\sin^2(x)\\le 1, so 3\\le 3+\\sin^2(x)\\le 4.",
                "Then \\frac{3}{x^2}\\le \\frac{3+\\sin^2(x)}{x^2}\\le \\frac{4}{x^2}.",
                "Since \\int_1^\\infty 1/x^2 dx converges (p=2>1), the given integral converges by comparison."
              ],
              "final_answer_latex": "\\text{Converges}",
              "verification": "Squeeze between constant multiples of 1/x^2."
            }
          },
          {
            "id": "comp_02",
            "difficulty": "Easy",
            "source": "generated_study_material",
            "task": "Decide whether it converges.",
            "prompt_latex": "\\int_1^{\\infty}\\frac{1+\\cos^2(x)}{x}\\,dx",
            "solution": {
              "steps": [
                "0\\le \\cos^2(x)\\le 1, so 1\\le 1+\\cos^2(x)\\le 2.",
                "Then \\frac{1}{x}\\le \\frac{1+\\cos^2(x)}{x}\\le \\frac{2}{x}.",
                "Since \\int_1^\\infty 1/x dx diverges, the given integral diverges by comparison."
              ],
              "final_answer_latex": "\\text{Diverges}",
              "verification": "Lower bound by 1/x is enough to force divergence."
            }
          },
          {
            "id": "comp_03",
            "difficulty": "Medium",
            "source": "generated_study_material",
            "task": "Decide whether it converges.",
            "prompt_latex": "\\int_1^{\\infty}\\frac{5+\\sin^2(x)}{x^{3/2}}\\,dx",
            "solution": {
              "steps": [
                "5\\le 5+\\sin^2(x)\\le 6.",
                "Thus \\frac{5}{x^{3/2}}\\le \\frac{5+\\sin^2(x)}{x^{3/2}}\\le \\frac{6}{x^{3/2}}.",
                "Since p=\\frac{3}{2}>1, \\int_1^\\infty 1/x^{3/2} dx converges, so the given integral converges."
              ],
              "final_answer_latex": "\\text{Converges}",
              "verification": "Compare to 1/x^{3/2} (p>1)."
            }
          },
          {
            "id": "comp_04",
            "difficulty": "Hard",
            "source": "generated_study_material",
            "task": "Find for which p the integral converges.",
            "prompt_latex": "\\int_1^{\\infty}\\frac{x^2+\\sin^2(x)}{x^p}\\,dx",
            "solution": {
              "steps": [
                "Note that 0\\le \\sin^2(x)\\le 1, so x^2 \\le x^2+\\sin^2(x)\\le x^2+1.",
                "Divide by x^p: x^{2-p}\\le \\frac{x^2+\\sin^2(x)}{x^p}\\le x^{2-p}+\\frac{1}{x^p}.",
                "The dominant term for large x is x^{2-p}.",
                "\\int_1^\\infty x^{2-p} dx converges iff 2-p < -1, i.e., p>3.",
                "Therefore the integral converges iff p>3."
              ],
              "final_answer_latex": "\\text{Converges iff }p>3",
              "verification": "Check the leading power: (x^2)/x^p = x^{2-p} behaves like a p-test with threshold p>3."
            }
          },
          {
            "id": "comp_05",
            "difficulty": "Tricky",
            "source": "generated_study_material",
            "task": "Decide whether it converges and explain briefly.",
            "prompt_latex": "\\int_1^{\\infty}\\sin^2(x)\\,dx",
            "solution": {
              "steps": [
                "Since 0\\le \\sin^2(x)\\le 1, the integrand does not go to 0 fast enough to have a finite total area.",
                "In fact, \\sin^2(x) has average value 1/2, so the integral grows roughly like \\int_1^T 1/2\\,dx ~ T/2.",
                "Therefore it diverges."
              ],
              "final_answer_latex": "\\text{Diverges}",
              "verification": "A necessary condition for convergence is that the integrand tends to 0; sin^2(x) does not shrink and the area accumulates without bound."
            }
          }
        ]
      },
      "phase_4_mastery": {
        "unlock": "Automatically awarded after the Practice pass rule is met.",
        "mastery_stamp": {
          "title": "Improper Comparison with sin^2/cos^2 Mastered",
          "pattern_id": "pattern_improper_comparison"
        },
        "what_mastery_means": [
          "You apply 0\u2264sin^2,cos^2\u22641 instantly.",
          "You build correct inequalities for the entire integrand.",
          "You apply the p-test and handle polynomial terms cleanly."
        ],
        "stats_shown_to_student": [
          "recognition_score_percent",
          "strategy_checkpoint_pass_rate",
          "practice_correct_count",
          "time_spent_seconds"
        ]
      },
      "generated_content_notice": "Practice problems and solutions in the workbench are generated study material designed to match the pattern. They are not claimed to be past exam questions."
    },
    "variant_drills": []
  },
  {
    "id": "pattern_trig_sub_complete_square",
    "name": "Completing the Square Trig Sub",
    "description": "Trig substitution required on a quadratic that is not a standard difference of squares.",
    "canonical_form_latex": "\\int \\frac{1}{\\sqrt{Ax^2+Bx+C}} \\, dx",
    "identification_signal": "Radical contains a quadratic with a middle 'x' term (e.g., 4x^2 + 4x + 5).",
    "frequency": "Low (but tricky)",
    "strategy": {
      "step_1": "Complete the square inside the radical to get \\sqrt{(ax+b)^2 + k}.",
      "step_2": "Perform substitution u = ax+b.",
      "step_3": "Identify standard Trig Sub form (e.g., \\sqrt{u^2+a^2} -> tan sub)."
    },
    "exam_references": [
      "Winter 2016 Midterm 1, Q2"
    ],
    "related_techniques": [
      "completing_the_square",
      "trig_substitution",
      "u_substitution"
    ],
    "workbench": {
      "flow_alignment": {
        "phase_1": {
          "name": "Recognition",
          "pass_threshold": "60% overall (40% spot-it + 60% quiz)",
          "spot_it_gate_to_quiz": ">= 50%"
        },
        "phase_2": {
          "name": "Strategy",
          "pass_threshold": "All checkpoints passed"
        },
        "phase_3": {
          "name": "Practice",
          "pass_threshold": "6 correct answers required"
        },
        "phase_4": {
          "name": "Mastery",
          "pass_threshold": "Automatic after practice"
        }
      },
      "phase_1_recognition": {
        "purpose": "Recognize when completing the square is required before a trig-sub/standard radical integral method applies.",
        "gating": {
          "spot_it_min_percent_to_unlock_quiz": 50,
          "spot_it_weight_percent": 40,
          "quiz_weight_percent": 60,
          "pass_min_percent": 60
        },
        "flashcards": [
          {
            "front": {
              "type": "cue",
              "text": "Square root contains a quadratic with a middle term (Bx)."
            },
            "back": {
              "title": "Complete the square first",
              "explanation": "The middle term prevents direct trig substitution until you rewrite Ax^2+Bx+C as A(x+h)^2+k."
            }
          },
          {
            "front": {
              "type": "cue",
              "latex": "Ax^2+Bx+C = A\\left(x+\\frac{B}{2A}\\right)^2 + \\left(C-\\frac{B^2}{4A}\\right)"
            },
            "back": {
              "title": "Completing the square formula",
              "explanation": "This rewrite converts the quadratic into a standard u^2\xB1a^2 form."
            }
          },
          {
            "front": {
              "type": "cue",
              "latex": "\\int \\frac{dx}{\\sqrt{(x+h)^2+a^2}}"
            },
            "back": {
              "title": "Standard form after substitution",
              "explanation": "Let x+h=a\\tan\\theta (or use asinh/ln equivalent)."
            }
          },
          {
            "front": {
              "type": "non_cue",
              "text": "Inside the root is already a^2 - x^2."
            },
            "back": {
              "title": "Standard trig-sub already",
              "explanation": "No completing the square is needed; use x=a\\sin	heta directly."
            }
          },
          {
            "front": {
              "type": "non_cue",
              "text": "No square root present."
            },
            "back": {
              "title": "Not trig substitution",
              "explanation": "This pattern is specifically for radicals of quadratics."
            }
          }
        ],
        "spot_it": {
          "instructions": "Decide match / not-match. Then read the explanation.",
          "items": [
            {
              "prompt_latex": "\\int \\frac{dx}{\\sqrt{4x^2+4x+5}}",
              "is_match": true,
              "key_cue": "Middle term inside root.",
              "explanation": "Quadratic with middle term inside a square root. Complete the square then substitute."
            },
            {
              "prompt_latex": "\\int \\frac{dx}{\\sqrt{9-x^2}}",
              "is_match": false,
              "key_cue": "No middle term.",
              "explanation": "Already standard a^2-x^2 form; no completing square required."
            },
            {
              "prompt_latex": "\\int \\frac{dx}{\\sqrt{x^2+6x+10}}",
              "is_match": true,
              "key_cue": "Middle term present.",
              "explanation": "Complete square: (x+3)^2+1. Then use standard \u222B du/\u221A(u^2+1)."
            },
            {
              "prompt_latex": "\\int \\frac{dx}{\\sqrt{x^2+1}}",
              "is_match": false,
              "key_cue": "No middle term.",
              "explanation": "Already standard u^2+1 (no completing square). This is a simpler case."
            },
            {
              "prompt_latex": "\\int \\frac{dx}{\\sqrt{x^2-4x+4}}",
              "is_match": true,
              "key_cue": "Perfect square after completing square.",
              "explanation": "Complete square: (x-2)^2. Be careful: sqrt((x-2)^2)=|x-2|, which changes the behavior."
            }
          ]
        },
        "recognition_quiz": {
          "instructions": "Choose the best answer. Explanations appear after each question.",
          "items": [
            {
              "question": "Why do we complete the square first?",
              "choices": [
                "To turn Ax^2+Bx+C into a shifted square plus/minus a constant, matching a standard radical form",
                "To remove dx",
                "To avoid constants of integration",
                "To make every integral equal arcsin"
              ],
              "answer_index": 0,
              "explanation": "Completing the square is what converts a messy quadratic into a standard substitution-friendly expression."
            },
            {
              "question": "After completing the square and substituting u=ax+b, what kind of standard integrals can appear?",
              "choices": [
                "\\int \\frac{du}{\\sqrt{u^2+a^2}} or \\int \\frac{du}{\\sqrt{a^2-u^2}}",
                "\\int u^u\\,du",
                "\\int \\sec u\\,du only",
                "\\int \\frac{1}{u}\\,du always"
              ],
              "answer_index": 0,
              "explanation": "Depending on the sign, you get u^2+a^2 or a^2-u^2."
            }
          ]
        }
      },
      "phase_2_strategy": {
        "purpose": "Complete square \u2192 substitute to remove shift \u2192 match standard form \u2192 integrate.",
        "steps": [
          {
            "title": "Complete the square inside the radical",
            "instruction": "Complete the square inside the radical to get \\sqrt{(ax+b)^2 + k}.",
            "why": "Completing the square rewrites the quadratic into a form that matches standard trig substitution patterns.",
            "how_to": [
              "Rewrite Ax^2+Bx+C as A\\left(x+\\frac{B}{2A}\\right)^2 + \\left(C-\\frac{B^2}{4A}\\right).",
              "Factor A if needed to isolate a clean square."
            ],
            "common_errors": [
              "Incorrectly halving B",
              "Forgetting to add/subtract the same quantity when completing the square"
            ],
            "checkpoint": {
              "question": "What shift is used when completing the square for Ax^2+Bx+C?",
              "answer": "x+\\frac{B}{2A}",
              "explanation": "That is the center of the square term."
            }
          },
          {
            "title": "Substitute to remove the shift",
            "instruction": "Perform substitution u = ax+b.",
            "why": "The substitution u=ax+b converts the expression into a standard root in u.",
            "how_to": [
              "Let u=ax+b (typically the inner linear expression after completing the square).",
              "Convert dx to du: dx=du/a.",
              "Rewrite the integral fully in terms of u."
            ],
            "common_errors": [
              "Substituting u but forgetting dx",
              "Leaving x terms after substitution"
            ],
            "checkpoint": {
              "question": "After u=ax+b, what must you do to dx?",
              "answer": "Replace dx with du/a.",
              "explanation": "That is required to complete the substitution."
            }
          },
          {
            "title": "Match a standard form and integrate",
            "instruction": "Identify standard Trig Sub form (e.g., \\sqrt{u^2+a^2} -> tan sub).",
            "why": "Once in u, the integral matches known forms like \u222Bdu/\u221A(u^2+a^2) (log/asinh) or \u222Bdu/\u221A(a^2-u^2) (arcsin).",
            "how_to": [
              "If you have \\sqrt{u^2+a^2}, you can use u=a\\tan\\theta or use the known result: \\int \\frac{du}{\\sqrt{u^2+a^2}}=\\ln|u+\\sqrt{u^2+a^2}|+C.",
              "If you have \\sqrt{a^2-u^2}, use u=a\\sin\\theta and arcsin."
            ],
            "common_errors": [
              "Choosing the wrong trig substitution for the sign",
              "Dropping absolute values in ln expressions"
            ],
            "checkpoint": {
              "question": "What is \u222B du/\u221A(u^2+a^2)?",
              "answer": "\\ln|u+\\sqrt{u^2+a^2}|+C",
              "explanation": "That is the standard antiderivative (equivalent to asinh(u/a))."
            }
          }
        ]
      },
      "phase_3_practice": {
        "purpose": "Practice completing the square and finishing the integral cleanly.",
        "pass_rule": {
          "correct_required": 6,
          "unlock_progressive": true
        },
        "difficulty_order": [
          "Easy",
          "Medium",
          "Hard",
          "Tricky",
          "Exam-Style"
        ],
        "problem_cards": [
          {
            "id": "cs_trig_01",
            "difficulty": "Easy",
            "source": "generated_study_material",
            "task": "Compute the integral.",
            "prompt_latex": "\\int \\frac{dx}{\\sqrt{4x^2+4x+5}}",
            "solution": {
              "steps": [
                "Complete the square: 4x^2+4x+5 = 4(x^2+x)+5 = 4\\left((x+\\frac{1}{2})^2-\\frac{1}{4}\\right)+5.",
                "=4(x+\\frac{1}{2})^2-1+5 = 4(x+\\frac{1}{2})^2+4 = 4\\left((x+\\frac{1}{2})^2+1\\right).",
                "So \\sqrt{4x^2+4x+5}=2\\sqrt{(x+\\frac{1}{2})^2+1}.",
                "Integral becomes \\int \\frac{dx}{2\\sqrt{(x+\\frac{1}{2})^2+1}} = \\frac{1}{2}\\int \\frac{dx}{\\sqrt{(x+\\frac{1}{2})^2+1}}.",
                "Let u=x+\\frac{1}{2}, du=dx: \\frac{1}{2}\\int \\frac{du}{\\sqrt{u^2+1}}.",
                "Use \\int \\frac{du}{\\sqrt{u^2+1}}=\\ln|u+\\sqrt{u^2+1}|+C.",
                "Substitute back."
              ],
              "final_answer_latex": "\\frac{1}{2}\\ln\\left|x+\\frac{1}{2}+\\sqrt{\\left(x+\\frac{1}{2}\\right)^2+1}\\right|+C",
              "verification": "Differentiate the final log expression and simplify to confirm the original integrand."
            }
          },
          {
            "id": "cs_trig_02",
            "difficulty": "Easy",
            "source": "generated_study_material",
            "task": "Compute the integral.",
            "prompt_latex": "\\int \\frac{dx}{\\sqrt{x^2+6x+10}}",
            "solution": {
              "steps": [
                "Complete the square: x^2+6x+10=(x+3)^2+1.",
                "Let u=x+3, du=dx. Integral becomes \\int \\frac{du}{\\sqrt{u^2+1}}.",
                "Antiderivative: \\ln|u+\\sqrt{u^2+1}|+C.",
                "Substitute back: u=x+3."
              ],
              "final_answer_latex": "\\ln\\left|x+3+\\sqrt{(x+3)^2+1}\\right|+C",
              "verification": "Differentiate to verify."
            }
          },
          {
            "id": "cs_trig_03",
            "difficulty": "Medium",
            "source": "generated_study_material",
            "task": "Compute the integral.",
            "prompt_latex": "\\int \\frac{dx}{\\sqrt{x^2-4x+8}}",
            "solution": {
              "steps": [
                "Complete the square: x^2-4x+8=(x-2)^2+4.",
                "Let u=x-2, du=dx: \\int \\frac{du}{\\sqrt{u^2+4}}.",
                "Use \\int \\frac{du}{\\sqrt{u^2+a^2}}=\\ln|u+\\sqrt{u^2+a^2}|+C with a=2.",
                "Result: \\ln|u+\\sqrt{u^2+4}|+C, then substitute back."
              ],
              "final_answer_latex": "\\ln\\left|x-2+\\sqrt{(x-2)^2+4}\\right|+C",
              "verification": "Differentiate and simplify to confirm."
            }
          },
          {
            "id": "cs_trig_04",
            "difficulty": "Hard",
            "source": "generated_study_material",
            "task": "Compute the integral (this becomes an a^2-u^2 form after completing the square).",
            "prompt_latex": "\\int \\frac{dx}{\\sqrt{9+6x-x^2}}",
            "solution": {
              "steps": [
                "Rewrite: 9+6x-x^2 = -(x^2-6x-9).",
                "Complete the square inside: x^2-6x-9=(x-3)^2-18.",
                "So 9+6x-x^2 = -\\left((x-3)^2-18\\right)=18-(x-3)^2.",
                "Integral becomes \\int \\frac{dx}{\\sqrt{18-(x-3)^2}}.",
                "Let u=x-3, du=dx: \\int \\frac{du}{\\sqrt{18-u^2}}.",
                "Use \\int \\frac{du}{\\sqrt{a^2-u^2}}=\\arcsin(u/a)+C with a=\\sqrt{18}=3\\sqrt{2}.",
                "Substitute back."
              ],
              "final_answer_latex": "\\arcsin\\left(\\frac{x-3}{3\\sqrt{2}}\\right)+C",
              "verification": "Differentiate arcsin(u/a): d/dx = 1/\u221A(a^2-u^2)\xB7du/dx."
            }
          },
          {
            "id": "cs_trig_05",
            "difficulty": "Tricky",
            "source": "generated_study_material",
            "task": "Compute the integral and explain the absolute value that appears.",
            "prompt_latex": "\\int \\frac{dx}{\\sqrt{x^2-4x+4}}",
            "solution": {
              "steps": [
                "Complete the square: x^2-4x+4=(x-2)^2.",
                "\\sqrt{(x-2)^2}=|x-2|.",
                "So the integral is \\int \\frac{dx}{|x-2|}.",
                "This depends on whether x>2 or x<2:",
                "If x>2, |x-2|=x-2, so integral = \\ln|x-2|+C.",
                "If x<2, |x-2|=-(x-2), so integral = -\\ln|x-2|+C.",
                "A single expression can be written piecewise; the key point is the absolute value."
              ],
              "final_answer_latex": "\\text{Piecewise: }\\ln|x-2|+C\\ (x>2),\\quad -\\ln|x-2|+C\\ (x<2)",
              "verification": "Differentiate the piecewise result on each interval (x>2 and x<2) to confirm."
            }
          }
        ]
      },
      "phase_4_mastery": {
        "unlock": "Automatically awarded after the Practice pass rule is met.",
        "mastery_stamp": {
          "title": "Complete-the-Square Trig Sub Mastered",
          "pattern_id": "pattern_trig_sub_complete_square"
        },
        "what_mastery_means": [
          "You can complete the square without algebra mistakes.",
          "You choose the correct standard form (u^2+a^2 vs a^2-u^2).",
          "You produce a correct final antiderivative and can verify by differentiation."
        ],
        "stats_shown_to_student": [
          "recognition_score_percent",
          "strategy_checkpoint_pass_rate",
          "practice_correct_count",
          "time_spent_seconds"
        ]
      },
      "generated_content_notice": "Practice problems and solutions in the workbench are generated study material designed to match the pattern. They are not claimed to be past exam questions."
    },
    "variant_drills": []
  },
  {
    "id": "pattern_de_separable_grouping",
    "name": "Separable DE via Grouping",
    "description": "A Differential Equation that looks impossible until you factor by grouping.",
    "canonical_form_latex": "\\frac{dy}{dx} = xy^2 + ay^2 + bx + ab = y^2(x+a) + b(x+a)",
    "identification_signal": "Four terms on the RHS involving mixed x and y, usually with squared terms.",
    "frequency": "Medium",
    "strategy": {
      "step_1": "Group the y terms and the constant terms.",
      "step_2": "Factor out common terms to reveal a shared binomial factor (e.g., (x+3)).",
      "step_3": "Rewrite as product (y^2+b)(x+a) and separate variables."
    },
    "exam_references": [
      "Winter 2016 Midterm 2, Q5"
    ],
    "related_techniques": [],
    "workbench": {
      "flow_alignment": {
        "phase_1": {
          "name": "Recognition",
          "pass_threshold": "60% overall (40% spot-it + 60% quiz)",
          "spot_it_gate_to_quiz": ">= 50%"
        },
        "phase_2": {
          "name": "Strategy",
          "pass_threshold": "All checkpoints passed"
        },
        "phase_3": {
          "name": "Practice",
          "pass_threshold": "6 correct answers required"
        },
        "phase_4": {
          "name": "Mastery",
          "pass_threshold": "Automatic after practice"
        }
      },
      "phase_1_recognition": {
        "purpose": "Learn to recognize when factor-by-grouping turns a DE into a separable product.",
        "gating": {
          "spot_it_min_percent_to_unlock_quiz": 50,
          "spot_it_weight_percent": 40,
          "quiz_weight_percent": 60,
          "pass_min_percent": 60
        },
        "flashcards": [
          {
            "front": {
              "type": "cue",
              "text": "Two terms contain y^2 and share the same x-expression after factoring."
            },
            "back": {
              "title": "Look for a common binomial in x",
              "explanation": "If both the y^2-terms and the non-y terms can produce the same (x+a), you can factor by grouping."
            }
          },
          {
            "front": {
              "type": "cue",
              "text": "Exactly four RHS terms that can be grouped into (y^2 terms) + (non-y terms)."
            },
            "back": {
              "title": "Four-term structure",
              "explanation": "This pattern is usually a 4-term RHS that becomes (x+a)(y^2+b)."
            }
          },
          {
            "front": {
              "type": "cue",
              "latex": "xy^2 + ay^2 + bx + ab"
            },
            "back": {
              "title": "Canonical structure",
              "explanation": "Group as y^2(x+a) + b(x+a)."
            }
          },
          {
            "front": {
              "type": "non_cue",
              "text": "RHS has four terms, but the non-y pair does NOT share the same (x+a)."
            },
            "back": {
              "title": "Near miss",
              "explanation": "If the x-factor does not match in both groups, forcing the factorization will fail."
            }
          },
          {
            "front": {
              "type": "non_cue",
              "text": "RHS contains y (not y^2) in some terms."
            },
            "back": {
              "title": "Different pattern",
              "explanation": "If the dependence on y is not consistent (y^2 vs y), the grouping-to-separable trick often doesn\u2019t apply."
            }
          }
        ],
        "spot_it": {
          "instructions": "For each prompt, decide match / not-match. Then read the explanation.",
          "items": [
            {
              "prompt_latex": "\\frac{dy}{dx}=xy^2+3y^2+2x+6",
              "is_match": true,
              "key_cue": "Both groups share (x+3).",
              "explanation": "Group: y^2(x+3)+2(x+3)=(x+3)(y^2+2). Then it is separable."
            },
            {
              "prompt_latex": "\\frac{dy}{dx}=xy^2+2y^2+5x+10",
              "is_match": true,
              "key_cue": "Both groups share (x+2).",
              "explanation": "Group: y^2(x+2)+5(x+2)=(x+2)(y^2+5)."
            },
            {
              "prompt_latex": "\\frac{dy}{dx}=xy^2+2y^2+5x+9",
              "is_match": false,
              "key_cue": "Non-y terms don\u2019t match the x-shift.",
              "explanation": "Non-y terms: 5x+9 do not factor as 5(x+2). The shared binomial fails."
            },
            {
              "prompt_latex": "\\frac{dy}{dx}=xy^2+3y+2x+6",
              "is_match": false,
              "key_cue": "Mismatch in y structure.",
              "explanation": "The y-dependence is mixed (y^2 vs y). Grouping will not create (y^2+b)."
            },
            {
              "prompt_latex": "\\frac{dy}{dx}=x(y^2+2)+3(y^2+2)",
              "is_match": true,
              "key_cue": "Already in product form.",
              "explanation": "Already factored: (x+3)(y^2+2)."
            },
            {
              "prompt_latex": "\\frac{dy}{dx}=(x+1)(y^2-4)",
              "is_match": true,
              "key_cue": "Product of x-only and y-only factors.",
              "explanation": "It is already separable after expanding or directly separating."
            },
            {
              "prompt_latex": "\\frac{dy}{dx}=xy^2+ay^2+bx+ab",
              "is_match": true,
              "key_cue": "Exact canonical match.",
              "explanation": "This is the canonical form. It factors to (x+a)(y^2+b)."
            },
            {
              "prompt_latex": "\\frac{dy}{dx}=xy^2+ay^2+bx+a b^2",
              "is_match": false,
              "key_cue": "Constant term breaks grouping.",
              "explanation": "The constant term does not match ab, so the shared factor is not (x+a)."
            }
          ]
        },
        "recognition_quiz": {
          "instructions": "Choose the best answer. Explanations are provided after each question.",
          "items": [
            {
              "question": "What is the defining move in this pattern?",
              "choices": [
                "Factor by grouping to reveal a shared binomial in x",
                "Use an integrating factor",
                "Differentiate both sides",
                "Apply trigonometric identities"
              ],
              "answer_index": 0,
              "explanation": "This pattern is about rearranging the RHS into (x+a)(y^2+b) so you can separate variables."
            },
            {
              "question": "After grouping, what form are you trying to reach?",
              "choices": [
                "\\frac{dy}{dx}=(x+a)(y^2+b)",
                "\\frac{dy}{dx}=y+P(x)",
                "y''+P(x)y'=0",
                "\\int u\\,dv=uv-\\int v\\,du"
              ],
              "answer_index": 0,
              "explanation": "Once you have a product of an x-only factor and a y-only factor, separation is immediate."
            },
            {
              "question": "Which quick check tells you grouping will work?",
              "choices": [
                "Both grouped pairs produce the same (x+a) factor",
                "There are four terms",
                "There is a fraction",
                "There is a y'"
              ],
              "answer_index": 0,
              "explanation": "Four terms is common, but the real check is a shared binomial factor in x."
            }
          ]
        }
      },
      "phase_2_strategy": {
        "purpose": "Follow the correct decision sequence to factor, separate, and integrate reliably.",
        "steps": [
          {
            "title": "Group the RHS into two logical pairs",
            "instruction": "Group the y terms and the constant terms.",
            "why": "Grouping lets you factor a common binomial in x from both pairs.",
            "how_to": [
              "Put the terms containing y^2 together.",
              "Put the remaining terms (no y) together.",
              "Do not expand anything yet; you want to see common factors."
            ],
            "common_errors": [
              "Grouping the wrong pairs of terms",
              "Changing signs when regrouping terms"
            ],
            "checkpoint": {
              "question": "Which terms should you group together first?",
              "answer": "The y^2 terms together, and the non-y terms together.",
              "explanation": "That is what makes the shared x-binomial visible."
            }
          },
          {
            "title": "Factor each group to reveal the shared binomial",
            "instruction": "Factor out common terms to reveal a shared binomial factor (e.g., (x+3)).",
            "why": "If both groups contain the same binomial (x+a), you can factor it out and create a product.",
            "how_to": [
              "Factor y^2 from the first group.",
              "Factor the constant b from the second group (or the common numerical factor).",
              "Check whether the remaining binomial is identical in both groups."
            ],
            "common_errors": [
              "Factoring incorrectly (dropping terms)",
              "Missing a negative sign when factoring"
            ],
            "checkpoint": {
              "question": "What exact thing must match after factoring both groups?",
              "answer": "The binomial in x, such as (x+a).",
              "explanation": "If the binomial does not match, the pattern does not apply."
            }
          },
          {
            "title": "Separate variables and integrate",
            "instruction": "Rewrite as product (y^2+b)(x+a) and separate variables.",
            "why": "Once written as (x+a)(y^2+b), you can move all y terms to one side and all x terms to the other.",
            "how_to": [
              "Rewrite as dy/dx = (x+a)(y^2+b).",
              "Divide by (y^2+b): dy/(y^2+b) = (x+a) dx.",
              "Integrate both sides and include a constant of integration.",
              "Optionally solve for y if requested."
            ],
            "common_errors": [
              "Forgetting the constant of integration",
              "Dividing by y^2+b without noting it cannot be zero"
            ],
            "checkpoint": {
              "question": "What is the separated form?",
              "answer": "\\frac{dy}{y^2+b}=(x+a)\\,dx",
              "explanation": "That is the standard separation step after factoring."
            }
          }
        ]
      },
      "phase_3_practice": {
        "purpose": "Practice full solutions until the method is automatic and error-free.",
        "pass_rule": {
          "correct_required": 6,
          "unlock_progressive": true
        },
        "difficulty_order": [
          "Easy",
          "Medium",
          "Hard",
          "Tricky",
          "Exam-Style"
        ],
        "problem_cards": [
          {
            "id": "de_group_01",
            "difficulty": "Easy",
            "source": "generated_study_material",
            "task": "Factor by grouping, separate variables, and solve for y.",
            "prompt_latex": "\\frac{dy}{dx}=xy^2+2y^2+3x+6",
            "solution": {
              "steps": [
                "Group: (xy^2+2y^2) + (3x+6).",
                "Factor each group: y^2(x+2) + 3(x+2).",
                "Factor the shared binomial: (x+2)(y^2+3).",
                "Separate: \\frac{dy}{y^2+3}=(x+2)\\,dx.",
                "Integrate: \\int \\frac{dy}{y^2+3}=\\int (x+2)\\,dx.",
                "Left: \\frac{1}{\\sqrt{3}}\\arctan\\!\\left(\\frac{y}{\\sqrt{3}}\\right). Right: \\frac{x^2}{2}+2x+C.",
                "Final: \\arctan\\!\\left(\\frac{y}{\\sqrt{3}}\\right)=\\sqrt{3}\\left(\\frac{x^2}{2}+2x+C\\right).",
                "Optional solve: y=\\sqrt{3}\\tan\\!\\Big(\\sqrt{3}\\big(\\frac{x^2}{2}+2x+C\\big)\\Big)."
              ],
              "final_answer_latex": "\\arctan\\!\\left(\\frac{y}{\\sqrt{3}}\\right)=\\sqrt{3}\\left(\\frac{x^2}{2}+2x+C\\right)",
              "verification": "Differentiate your implicit solution to confirm it satisfies dy/dx=(x+2)(y^2+3)."
            }
          },
          {
            "id": "de_group_02",
            "difficulty": "Easy",
            "source": "generated_study_material",
            "task": "Factor by grouping and separate variables (you may leave y implicit).",
            "prompt_latex": "\\frac{dy}{dx}=xy^2+5y^2+4x+20",
            "solution": {
              "steps": [
                "Group: (xy^2+5y^2)+(4x+20).",
                "Factor: y^2(x+5)+4(x+5)=(x+5)(y^2+4).",
                "Separate: \\frac{dy}{y^2+4}=(x+5)\\,dx.",
                "Integrate: \\frac{1}{2}\\arctan\\!\\left(\\frac{y}{2}\\right)=\\frac{x^2}{2}+5x+C.",
                "Final (implicit): \\arctan\\!\\left(\\frac{y}{2}\\right)=x^2+10x+C."
              ],
              "final_answer_latex": "\\arctan\\!\\left(\\frac{y}{2}\\right)=x^2+10x+C",
              "verification": "Differentiate implicitly and simplify to recover dy/dx=(x+5)(y^2+4)."
            }
          },
          {
            "id": "de_group_03",
            "difficulty": "Medium",
            "source": "generated_study_material",
            "task": "Solve the separable DE (hint: it factors into (x-3)(y^2+2)).",
            "prompt_latex": "\\frac{dy}{dx}=xy^2-3y^2+2x-6",
            "solution": {
              "steps": [
                "Group: (xy^2-3y^2) + (2x-6).",
                "Factor: y^2(x-3)+2(x-3)=(x-3)(y^2+2).",
                "Separate: \\frac{dy}{y^2+2}=(x-3)\\,dx.",
                "Integrate: \\frac{1}{\\sqrt{2}}\\arctan\\!\\left(\\frac{y}{\\sqrt{2}}\\right)=\\frac{x^2}{2}-3x+C.",
                "Final: \\arctan\\!\\left(\\frac{y}{\\sqrt{2}}\\right)=\\sqrt{2}\\left(\\frac{x^2}{2}-3x+C\\right)."
              ],
              "final_answer_latex": "\\arctan\\!\\left(\\frac{y}{\\sqrt{2}}\\right)=\\sqrt{2}\\left(\\frac{x^2}{2}-3x+C\\right)",
              "verification": "Differentiate the implicit relation; use d/dx[arctan(y/\u221A2)]=(y'/(y^2+2))."
            }
          },
          {
            "id": "de_group_04",
            "difficulty": "Medium",
            "source": "generated_study_material",
            "task": "Solve the IVP.",
            "prompt_latex": "\\frac{dy}{dx}=xy^2+4y^2-3x-12,\\quad y(0)=1",
            "solution": {
              "steps": [
                "Group: (xy^2+4y^2)+(-3x-12).",
                "Factor: y^2(x+4)-3(x+4)=(x+4)(y^2-3).",
                "Separate: \\frac{dy}{y^2-3}=(x+4)\\,dx.",
                "Integrate: \\int\\frac{dy}{y^2-3}=\\int (x+4)\\,dx.",
                "Use \\int \\frac{dy}{y^2-a^2}=\\frac{1}{2a}\\ln\\left|\\frac{y-a}{y+a}\\right|.",
                "Here a=\\sqrt{3}: \\frac{1}{2\\sqrt{3}}\\ln\\left|\\frac{y-\\sqrt{3}}{y+\\sqrt{3}}\\right|=\\frac{x^2}{2}+4x+C.",
                "Apply y(0)=1 to find C:",
                "\\frac{1}{2\\sqrt{3}}\\ln\\left|\\frac{1-\\sqrt{3}}{1+\\sqrt{3}}\\right|=C.",
                "Final (implicit):",
                "\\frac{1}{2\\sqrt{3}}\\ln\\left|\\frac{y-\\sqrt{3}}{y+\\sqrt{3}}\\right|=\\frac{x^2}{2}+4x+\\frac{1}{2\\sqrt{3}}\\ln\\left|\\frac{1-\\sqrt{3}}{1+\\sqrt{3}}\\right|."
              ],
              "final_answer_latex": "\\frac{1}{2\\sqrt{3}}\\ln\\left|\\frac{y-\\sqrt{3}}{y+\\sqrt{3}}\\right|=\\frac{x^2}{2}+4x+\\frac{1}{2\\sqrt{3}}\\ln\\left|\\frac{1-\\sqrt{3}}{1+\\sqrt{3}}\\right|",
              "verification": "Differentiate and simplify to confirm dy/dx=(x+4)(y^2-3)."
            }
          },
          {
            "id": "de_group_05",
            "difficulty": "Hard",
            "source": "generated_study_material",
            "task": "Solve in general form (in terms of a and b).",
            "prompt_latex": "\\frac{dy}{dx}=xy^2+ay^2+bx+ab",
            "solution": {
              "steps": [
                "Group: (xy^2+ay^2) + (bx+ab).",
                "Factor each group: y^2(x+a)+b(x+a).",
                "Factor shared binomial: (x+a)(y^2+b).",
                "Separate: \\frac{dy}{y^2+b}=(x+a)\\,dx.",
                "Integrate RHS: \\int (x+a)\\,dx=\\frac{x^2}{2}+ax+C.",
                "Integrate LHS depends on sign of b:",
                "If b>0: \\int \\frac{dy}{y^2+b}=\\frac{1}{\\sqrt{b}}\\arctan\\!\\left(\\frac{y}{\\sqrt{b}}\\right).",
                "If b<0: write b=-a^2 and use \\int \\frac{dy}{y^2-a^2}=\\frac{1}{2a}\\ln\\left|\\frac{y-a}{y+a}\\right|."
              ],
              "final_answer_latex": "\\int \\frac{dy}{y^2+b}=\\frac{x^2}{2}+ax+C",
              "verification": "Check by differentiating the implicit relationship and recovering dy/dx=(x+a)(y^2+b)."
            }
          },
          {
            "id": "de_group_06",
            "difficulty": "Tricky",
            "source": "generated_study_material",
            "task": "Decide whether the grouping-to-separable pattern applies. If not, explain why.",
            "prompt_latex": "\\frac{dy}{dx}=xy^2+2y^2+3x+5",
            "solution": {
              "steps": [
                "Try grouping: (xy^2+2y^2)+(3x+5)=y^2(x+2)+(3x+5).",
                "For the pattern to apply, the second group must factor as 3(x+2)=3x+6.",
                "But 3x+5 is not 3x+6, so there is no shared (x+2).",
                "Conclusion: this is a near miss; do not force the pattern."
              ],
              "final_answer_latex": "\\text{Pattern does not apply (no shared binomial after grouping).}",
              "verification": "A quick check is to factor each group and see whether the same (x+a) appears in both."
            }
          }
        ]
      },
      "phase_4_mastery": {
        "unlock": "Automatically awarded after the Practice pass rule is met.",
        "mastery_stamp": {
          "title": "Pattern Mastered",
          "pattern_id": "pattern_de_separable_grouping"
        },
        "what_mastery_means": [
          "You can recognize the grouping structure quickly.",
          "You can factor to (x+a)(y^2+b) without sign errors.",
          "You can separate and integrate with the correct antiderivative form."
        ],
        "stats_shown_to_student": [
          "recognition_score_percent",
          "strategy_checkpoint_pass_rate",
          "practice_correct_count",
          "time_spent_seconds"
        ]
      },
      "generated_content_notice": "Practice problems and solutions in the workbench are generated study material designed to match the pattern. They are not claimed to be past exam questions."
    },
    "variant_drills": []
  },
  {
    "id": "pattern_ibp_half_angle",
    "name": "Half-Angle Integration by Parts",
    "description": "An integral of x multiplied by sin^2 or cos^2, requiring a double-angle identity before IBP.",
    "canonical_form_latex": "\\int x \\sin^2(ax) \\, dx",
    "identification_signal": "Polynomial x times an even power of sine or cosine.",
    "frequency": "Medium",
    "strategy": {
      "step_1": "Apply identity: \\sin^2(ax) = \\frac{1-\\cos(2ax)}{2}.",
      "step_2": "Split into two integrals: \\int x/2 and \\int (x/2)\\cos(2ax).",
      "step_3": "Integrate the first term directly (Power Rule).",
      "step_4": "Use IBP on the second term."
    },
    "exam_references": [
      "Winter 2014 Midterm 1, Q3"
    ],
    "related_techniques": [],
    "workbench": {
      "flow_alignment": {
        "phase_1": {
          "name": "Recognition",
          "pass_threshold": "60% overall (40% spot-it + 60% quiz)",
          "spot_it_gate_to_quiz": ">= 50%"
        },
        "phase_2": {
          "name": "Strategy",
          "pass_threshold": "All checkpoints passed"
        },
        "phase_3": {
          "name": "Practice",
          "pass_threshold": "6 correct answers required"
        },
        "phase_4": {
          "name": "Mastery",
          "pass_threshold": "Automatic after practice"
        }
      },
      "phase_1_recognition": {
        "purpose": "Recognize when a squared trig term should be rewritten before applying Integration by Parts.",
        "gating": {
          "spot_it_min_percent_to_unlock_quiz": 50,
          "spot_it_weight_percent": 40,
          "quiz_weight_percent": 60,
          "pass_min_percent": 60
        },
        "flashcards": [
          {
            "front": {
              "type": "cue",
              "text": "An x (or polynomial) multiplying sin^2(ax) or cos^2(ax)."
            },
            "back": {
              "title": "Product: polynomial \xD7 even-power trig",
              "explanation": "The even power signals a half-angle identity before Integration by Parts."
            }
          },
          {
            "front": {
              "type": "cue",
              "latex": "\\int x\\sin^2(ax)\\,dx"
            },
            "back": {
              "title": "Canonical structure",
              "explanation": "Rewrite \\sin^2(ax)=\\frac{1-\\cos(2ax)}{2} to split the integral."
            }
          },
          {
            "front": {
              "type": "cue",
              "latex": "\\sin^2(ax)=\\frac{1-\\cos(2ax)}{2}"
            },
            "back": {
              "title": "Key identity",
              "explanation": "This identity turns the integral into a simple polynomial integral plus an IBP-friendly trig product."
            }
          },
          {
            "front": {
              "type": "non_cue",
              "text": "Integral is sin(ax) or cos(ax) (no square)."
            },
            "back": {
              "title": "Too simple",
              "explanation": "Without an even power, you usually do a basic substitution, not half-angle then IBP."
            }
          },
          {
            "front": {
              "type": "non_cue",
              "text": "Integral is sin^m(ax)cos^n(ax) with large m,n."
            },
            "back": {
              "title": "Different trig pattern",
              "explanation": "Those are typically handled by trig-power strategies (parity rules), not x\xB7sin^2(ax)."
            }
          }
        ],
        "spot_it": {
          "instructions": "Decide match / not-match. Then read the explanation.",
          "items": [
            {
              "prompt_latex": "\\int x\\sin^2(3x)\\,dx",
              "is_match": true,
              "key_cue": "x\xB7sin^2(ax)",
              "explanation": "Even power trig with a polynomial factor. Use half-angle identity then split; IBP on the cos term."
            },
            {
              "prompt_latex": "\\int x\\cos^2(2x)\\,dx",
              "is_match": true,
              "key_cue": "x\xB7cos^2(ax)",
              "explanation": "Same pattern with cos^2. Use cos^2(ax)=(1+cos(2ax))/2, then IBP on x cos(2ax)."
            },
            {
              "prompt_latex": "\\int x\\sin(3x)\\,dx",
              "is_match": false,
              "key_cue": "Missing even power trig.",
              "explanation": "No square. This is direct IBP without half-angle identity."
            },
            {
              "prompt_latex": "\\int \\sin^2(3x)\\,dx",
              "is_match": false,
              "key_cue": "No polynomial multiplier.",
              "explanation": "No polynomial factor. You can use the identity, but the specific 'half-angle then IBP' pattern is not needed."
            },
            {
              "prompt_latex": "\\int x^2\\sin^2(x)\\,dx",
              "is_match": true,
              "key_cue": "Polynomial \xD7 sin^2.",
              "explanation": "Still polynomial \xD7 sin^2. Half-angle identity first; IBP will be needed (possibly twice)."
            }
          ]
        },
        "recognition_quiz": {
          "instructions": "Choose the best answer. Explanations appear after each question.",
          "items": [
            {
              "question": "Why do we use a half-angle identity first?",
              "choices": [
                "It removes the square and creates a term like x\xB7cos(2ax) that is ideal for IBP",
                "It always makes trig integrals disappear",
                "It turns every integral into a p-test",
                "It avoids constants of integration"
              ],
              "answer_index": 0,
              "explanation": "Half-angle identities convert sin^2 or cos^2 into a constant term plus a single cosine term."
            },
            {
              "question": "After rewriting sin^2(ax), what do you typically do next?",
              "choices": [
                "Split the integral into two pieces",
                "Differentiate both sides",
                "Multiply everything out into a single fraction",
                "Choose u=x^2 immediately"
              ],
              "answer_index": 0,
              "explanation": "Splitting isolates the easy polynomial integral from the IBP integral."
            }
          ]
        }
      },
      "phase_2_strategy": {
        "purpose": "Follow the correct sequence: identity \u2192 split \u2192 power rule \u2192 IBP.",
        "steps": [
          {
            "title": "Rewrite the squared trig using a half-angle identity",
            "instruction": "Apply identity: \\sin^2(ax) = \\frac{1-\\cos(2ax)}{2}.",
            "why": "This removes the square so the integral becomes a sum of simpler integrals.",
            "how_to": [
              "For sine: \\sin^2(ax)=\\frac{1-\\cos(2ax)}{2}.",
              "For cosine: \\cos^2(ax)=\\frac{1+\\cos(2ax)}{2}."
            ],
            "common_errors": [
              "Using the wrong sign (mixing sine and cosine identities)",
              "Forgetting the factor of 1/2"
            ],
            "checkpoint": {
              "question": "What identity should you use for sin^2(ax)?",
              "answer": "\\sin^2(ax)=\\frac{1-\\cos(2ax)}{2}",
              "explanation": "That is the standard half-angle identity for sine squared."
            }
          },
          {
            "title": "Split into two integrals",
            "instruction": "Split into two integrals: \\int x/2 and \\int (x/2)\\cos(2ax).",
            "why": "Once expanded, one integral is purely polynomial and the other is polynomial \xD7 cosine, which is IBP-friendly.",
            "how_to": [
              "Distribute the 1/2 carefully.",
              "Write the result as (1/2)\u222Bx dx \xB1 (1/2)\u222Bx cos(2ax) dx."
            ],
            "common_errors": [
              "Dropping the 1/2 factor on one term",
              "Forgetting the sign on the cosine term"
            ],
            "checkpoint": {
              "question": "Why do we split?",
              "answer": "So we can do the polynomial part directly and use IBP only on the trig-product part.",
              "explanation": "Splitting isolates the different techniques."
            }
          },
          {
            "title": "Integrate the polynomial piece directly",
            "instruction": "Integrate the first term directly (Power Rule).",
            "why": "This part is a standard power-rule integral and should be quick and error-free.",
            "how_to": [
              "(1/2)\\int x\\,dx = \\frac{x^2}{4}.",
              "Keep the constant factor outside while integrating."
            ],
            "common_errors": [
              "Integrating x as ln x",
              "Forgetting the constant factor"
            ],
            "checkpoint": {
              "question": "What is (1/2)\u222Bx dx?",
              "answer": "\\frac{x^2}{4}",
              "explanation": "Use the power rule: \u222Bx dx = x^2/2, then multiply by 1/2."
            }
          },
          {
            "title": "Use Integration by Parts on the trig-product piece",
            "instruction": "Use IBP on the second term.",
            "why": "IBP is the standard tool for polynomial \xD7 trig products.",
            "how_to": [
              "Let u = x so du = dx.",
              "Let dv = \\cos(2ax)\\,dx so v=\\frac{1}{2a}\\sin(2ax).",
              "Then \\int x\\cos(2ax)\\,dx = \\frac{x}{2a}\\sin(2ax) + \\frac{1}{(2a)^2}\\cos(2ax) + C."
            ],
            "common_errors": [
              "Forgetting the minus sign in IBP",
              "Incorrect antiderivative of cos(2ax)"
            ],
            "checkpoint": {
              "question": "If dv=cos(2ax)dx, what is v?",
              "answer": "\\frac{1}{2a}\\sin(2ax)",
              "explanation": "Because \u222Bcos(kx)dx = (1/k)sin(kx)."
            }
          }
        ]
      },
      "phase_3_practice": {
        "purpose": "Build speed and accuracy on half-angle + IBP integrals.",
        "pass_rule": {
          "correct_required": 6,
          "unlock_progressive": true
        },
        "difficulty_order": [
          "Easy",
          "Medium",
          "Hard",
          "Tricky",
          "Exam-Style"
        ],
        "problem_cards": [
          {
            "id": "ibp_ha_01",
            "difficulty": "Easy",
            "source": "generated_study_material",
            "task": "Compute the integral.",
            "prompt_latex": "\\int x\\sin^2(3x)\\,dx",
            "solution": {
              "steps": [
                "Use \\sin^2(3x)=\\frac{1-\\cos(6x)}{2}.",
                "I=\\frac{1}{2}\\int x\\,dx-\\frac{1}{2}\\int x\\cos(6x)\\,dx.",
                "\\frac{1}{2}\\int x\\,dx=\\frac{x^2}{4}.",
                "For J=\\int x\\cos(6x)\\,dx: let u=x, dv=\\cos(6x)\\,dx.",
                "Then v=\\frac{1}{6}\\sin(6x), so J=\\frac{x}{6}\\sin(6x)-\\int \\frac{1}{6}\\sin(6x)\\,dx.",
                "\\int \\sin(6x)\\,dx=-\\frac{1}{6}\\cos(6x), so J=\\frac{x}{6}\\sin(6x)+\\frac{1}{36}\\cos(6x).",
                "I=\\frac{x^2}{4}-\\frac{1}{2}\\left(\\frac{x}{6}\\sin(6x)+\\frac{1}{36}\\cos(6x)\\right)+C."
              ],
              "final_answer_latex": "\\frac{x^2}{4}-\\frac{x}{12}\\sin(6x)-\\frac{1}{72}\\cos(6x)+C",
              "verification": "Differentiate your final answer and simplify to recover x\xB7sin^2(3x)."
            }
          },
          {
            "id": "ibp_ha_02",
            "difficulty": "Easy",
            "source": "generated_study_material",
            "task": "Compute the integral.",
            "prompt_latex": "\\int x\\cos^2(2x)\\,dx",
            "solution": {
              "steps": [
                "Use \\cos^2(2x)=\\frac{1+\\cos(4x)}{2}.",
                "I=\\frac{1}{2}\\int x\\,dx+\\frac{1}{2}\\int x\\cos(4x)\\,dx.",
                "\\frac{1}{2}\\int x\\,dx=\\frac{x^2}{4}.",
                "For J=\\int x\\cos(4x)\\,dx: u=x, dv=\\cos(4x)\\,dx, v=\\frac{1}{4}\\sin(4x).",
                "J=\\frac{x}{4}\\sin(4x)-\\int \\frac{1}{4}\\sin(4x)\\,dx=\\frac{x}{4}\\sin(4x)+\\frac{1}{16}\\cos(4x).",
                "I=\\frac{x^2}{4}+\\frac{1}{2}\\left(\\frac{x}{4}\\sin(4x)+\\frac{1}{16}\\cos(4x)\\right)+C."
              ],
              "final_answer_latex": "\\frac{x^2}{4}+\\frac{x}{8}\\sin(4x)+\\frac{1}{32}\\cos(4x)+C",
              "verification": "Differentiate to check you get x\xB7cos^2(2x)."
            }
          },
          {
            "id": "ibp_ha_03",
            "difficulty": "Medium",
            "source": "generated_study_material",
            "task": "Find a general formula in terms of a.",
            "prompt_latex": "\\int x\\sin^2(ax)\\,dx\\quad (a\\ne 0)",
            "solution": {
              "steps": [
                "\\sin^2(ax)=\\frac{1-\\cos(2ax)}{2}.",
                "I=\\frac{1}{2}\\int x\\,dx-\\frac{1}{2}\\int x\\cos(2ax)\\,dx.",
                "\\frac{1}{2}\\int x\\,dx=\\frac{x^2}{4}.",
                "For J=\\int x\\cos(2ax)\\,dx: u=x, dv=\\cos(2ax)\\,dx, v=\\frac{1}{2a}\\sin(2ax).",
                "J=\\frac{x}{2a}\\sin(2ax)-\\int \\frac{1}{2a}\\sin(2ax)\\,dx.",
                "\\int \\sin(2ax)\\,dx=-\\frac{1}{2a}\\cos(2ax), so J=\\frac{x}{2a}\\sin(2ax)+\\frac{1}{4a^2}\\cos(2ax).",
                "I=\\frac{x^2}{4}-\\frac{1}{2}\\left(\\frac{x}{2a}\\sin(2ax)+\\frac{1}{4a^2}\\cos(2ax)\\right)+C."
              ],
              "final_answer_latex": "\\frac{x^2}{4}-\\frac{x}{4a}\\sin(2ax)-\\frac{1}{8a^2}\\cos(2ax)+C",
              "verification": "Differentiate and use trig identities to confirm."
            }
          },
          {
            "id": "ibp_ha_04",
            "difficulty": "Hard",
            "source": "generated_study_material",
            "task": "Compute the integral (you will need half-angle plus IBP twice).",
            "prompt_latex": "\\int x^2\\sin^2(x)\\,dx",
            "solution": {
              "steps": [
                "\\sin^2(x)=\\frac{1-\\cos(2x)}{2}. So I=\\frac{1}{2}\\int x^2\\,dx-\\frac{1}{2}\\int x^2\\cos(2x)\\,dx.",
                "\\frac{1}{2}\\int x^2 dx=\\frac{x^3}{6}.",
                "For J=\u222B x^2 cos(2x) dx, use IBP with u=x^2, dv=cos(2x)dx.",
                "Then du=2x dx and v=\\frac{1}{2}\\sin(2x). So J=\\frac{x^2}{2}\\sin(2x)-\\int x\\sin(2x)\\,dx.",
                "For K=\u222B x sin(2x) dx, use IBP again: u=x, dv=sin(2x)dx.",
                "Then v=-\\frac{1}{2}\\cos(2x), so K=-\\frac{x}{2}\\cos(2x)+\\frac{1}{2}\\int \\cos(2x)\\,dx.",
                "\\int \\cos(2x)dx=\\frac{1}{2}\\sin(2x). So K=-\\frac{x}{2}\\cos(2x)+\\frac{1}{4}\\sin(2x).",
                "Thus J=\\frac{x^2}{2}\\sin(2x)-K=\\frac{x^2}{2}\\sin(2x)+\\frac{x}{2}\\cos(2x)-\\frac{1}{4}\\sin(2x).",
                "I=\\frac{x^3}{6}-\\frac{1}{2}J+C."
              ],
              "final_answer_latex": "\\frac{x^3}{6}-\\frac{x^2}{4}\\sin(2x)-\\frac{x}{4}\\cos(2x)+\\frac{1}{8}\\sin(2x)+C",
              "verification": "Differentiate to confirm the integrand x^2 sin^2(x)."
            }
          },
          {
            "id": "ibp_ha_05",
            "difficulty": "Tricky",
            "source": "generated_study_material",
            "task": "Decide whether the half-angle-then-IBP pattern applies.",
            "prompt_latex": "\\int x\\sin(2x)\\,dx",
            "solution": {
              "steps": [
                "There is no squared trig term, so the half-angle identity is unnecessary.",
                "This is a standard polynomial \xD7 trig IBP problem: choose u=x, dv=sin(2x)dx.",
                "Conclusion: pattern does not apply; use regular IBP instead."
              ],
              "final_answer_latex": "\\text{Pattern does not apply (no }\\sin^2\\text{ or }\\cos^2\\text{ term).}",
              "verification": "Check the integrand: half-angle identities are triggered by sin^2 or cos^2."
            }
          }
        ]
      },
      "phase_4_mastery": {
        "unlock": "Automatically awarded after the Practice pass rule is met.",
        "mastery_stamp": {
          "title": "Half-Angle + IBP Mastered",
          "pattern_id": "pattern_ibp_half_angle"
        },
        "what_mastery_means": [
          "You rewrite sin^2/cos^2 correctly every time.",
          "You split the integral cleanly and keep constants/factors consistent.",
          "You execute IBP on x\xB7cos(2ax) without sign or constant mistakes."
        ],
        "stats_shown_to_student": [
          "recognition_score_percent",
          "strategy_checkpoint_pass_rate",
          "practice_correct_count",
          "time_spent_seconds"
        ]
      },
      "generated_content_notice": "Practice problems and solutions in the workbench are generated study material designed to match the pattern. They are not claimed to be past exam questions."
    },
    "variant_drills": []
  }
];

// worker/src/lib/platformHelpers.ts
var PLAN_CREDITS = {
  free: 5,
  starter: 25,
  unlimited: 999
};
var FREE_FEATURE_WINDOW_SECONDS = 30 * 24 * 60 * 60;
var FREE_FEATURE_LIMIT = 3;
var PASSWORD_MIN_LENGTH = 8;
var LOGIN_RATE_LIMIT_MAX_ATTEMPTS = 5;
var LOGIN_RATE_LIMIT_WINDOW_SECONDS = 60;
var LOGIN_RATE_LIMIT_BLOCK_SECONDS = 60;
var PLAN_RANK = {
  free: 0,
  starter: 1,
  unlimited: 2
};
var FEATURE_REQUIREMENTS = {
  question_library: {
    requiredPlan: "starter",
    message: "Question Library is available on Starter and Unlimited plans."
  },
  question_practice: {
    requiredPlan: "starter",
    message: "Practice Questions are available on Starter and Unlimited plans."
  },
  question_bundle: {
    requiredPlan: "starter",
    message: "Question bundles are available on Starter and Unlimited plans."
  },
  midterm_archive: {
    requiredPlan: "starter",
    message: "Past exam simulations are available on Starter and Unlimited plans."
  },
  midterm_extended_presets: {
    requiredPlan: "starter",
    message: "Extended midterm presets are available on Starter and Unlimited plans."
  },
  midterm_custom_weighting: {
    requiredPlan: "unlimited",
    message: "Custom midterm weighting is available on the Unlimited plan."
  }
};
var MIDTERM_PRESET_DEFAULTS = {
  past_exam: { creditCost: 0, questionCount: 7 },
  quick: { creditCost: 2, questionCount: 5 },
  easy: { creditCost: 2, questionCount: 6 },
  medium: { creditCost: 3, questionCount: 8 },
  standard: { creditCost: 3, questionCount: 7 },
  hard: { creditCost: 3, questionCount: 10 },
  deep: { creditCost: 4, questionCount: 10 },
  balanced: { creditCost: 3, questionCount: 7 },
  cram: { creditCost: 2, questionCount: 5 },
  weakness: { creditCost: 3, questionCount: 10 },
  technique: { creditCost: 3, questionCount: 8 },
  exam: { creditCost: 3, questionCount: 7 },
  comprehensive: { creditCost: 4, questionCount: 10 }
};
var CORS_ALLOWED_ORIGINS = [
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  "http://localhost:5174",
  "http://127.0.0.1:5174",
  "http://localhost:5175",
  "http://127.0.0.1:5175",
  "http://localhost:5176",
  "http://127.0.0.1:5176",
  "http://localhost:4173",
  "http://127.0.0.1:4173",
  "http://localhost:4174",
  "http://127.0.0.1:4174",
  "http://localhost:4175",
  "http://127.0.0.1:4175",
  "https://arkived.org",
  "https://www.arkived.org",
  "https://arkived.clawdbotinstaller.workers.dev",
  "https://staging.arkived.org"
];
var TRUSTED_ORIGIN_HOSTS = /* @__PURE__ */ new Set([
  "localhost:5173",
  "127.0.0.1:5173",
  "localhost:5174",
  "127.0.0.1:5174",
  "localhost:5175",
  "127.0.0.1:5175",
  "localhost:5176",
  "127.0.0.1:5176",
  "localhost:5180",
  "127.0.0.1:5180",
  "localhost:4173",
  "127.0.0.1:4173",
  "localhost:4174",
  "127.0.0.1:4174",
  "localhost:4175",
  "127.0.0.1:4175",
  "arkived.org",
  "www.arkived.org",
  "arkived.clawdbotinstaller.workers.dev",
  "staging.arkived.org"
]);
function safeParseJson(raw2, fallback) {
  if (!raw2)
    return fallback;
  try {
    return JSON.parse(raw2);
  } catch {
    return fallback;
  }
}
__name(safeParseJson, "safeParseJson");
function generateId() {
  return crypto.randomUUID();
}
__name(generateId, "generateId");
function generateReferralCode() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 8; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}
__name(generateReferralCode, "generateReferralCode");
async function generateUniqueReferralCode(db) {
  for (let attempt = 0; attempt < 12; attempt += 1) {
    const code = generateReferralCode();
    const existing = await db.prepare("SELECT id FROM users WHERE referral_code = ? LIMIT 1").bind(code).first();
    if (!existing)
      return code;
  }
  throw new Error("Failed to generate unique referral code");
}
__name(generateUniqueReferralCode, "generateUniqueReferralCode");
function isReferralCodeUniqueConstraintError(error) {
  const message = error instanceof Error ? error.message : String(error ?? "");
  const normalized = message.toLowerCase();
  return normalized.includes("unique") && normalized.includes("referral_code");
}
__name(isReferralCodeUniqueConstraintError, "isReferralCodeUniqueConstraintError");
var nowTs = /* @__PURE__ */ __name(() => Math.floor(Date.now() / 1e3), "nowTs");
var json = /* @__PURE__ */ __name(async (c) => {
  try {
    return await c.req.json();
  } catch {
    return {};
  }
}, "json");
var getAuthToken = /* @__PURE__ */ __name((c) => {
  const header = c.req.header("Authorization");
  if (!header)
    return null;
  const [type, token] = header.split(" ");
  if (type !== "Bearer" || !token)
    return null;
  return token;
}, "getAuthToken");
var toHex = /* @__PURE__ */ __name((bytes) => Array.from(bytes).map((b) => b.toString(16).padStart(2, "0")).join(""), "toHex");
var fromHex = /* @__PURE__ */ __name((hex) => {
  const bytes = new Uint8Array(hex.length / 2);
  for (let i = 0; i < bytes.length; i++) {
    bytes[i] = parseInt(hex.substr(i * 2, 2), 16);
  }
  return bytes;
}, "fromHex");
var hashPassword = /* @__PURE__ */ __name(async (password, salt) => {
  const enc = new TextEncoder();
  const baseKey = await crypto.subtle.importKey("raw", enc.encode(password), "PBKDF2", false, ["deriveBits"]);
  const saltBytes = salt ?? crypto.getRandomValues(new Uint8Array(16));
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt: saltBytes, iterations: 1e5, hash: "SHA-256" },
    baseKey,
    256
  );
  return { saltHex: toHex(saltBytes), hashHex: toHex(new Uint8Array(bits)) };
}, "hashPassword");
var verifyPassword = /* @__PURE__ */ __name(async (password, stored) => {
  const [saltHex, hashHex] = stored.split(":");
  if (!saltHex || !hashHex)
    return false;
  const { hashHex: computed } = await hashPassword(password, fromHex(saltHex));
  return computed === hashHex;
}, "verifyPassword");
var validatePassword = /* @__PURE__ */ __name((password) => {
  if (password.length < PASSWORD_MIN_LENGTH) {
    return `Password must be at least ${PASSWORD_MIN_LENGTH} characters`;
  }
  if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    return "Password must include at least one letter and one number";
  }
  return null;
}, "validatePassword");
var generateSecureToken = /* @__PURE__ */ __name((size = 32) => {
  return toHex(crypto.getRandomValues(new Uint8Array(size)));
}, "generateSecureToken");
var sha256Hex = /* @__PURE__ */ __name(async (value) => {
  const bytes = new TextEncoder().encode(value);
  const hash = await crypto.subtle.digest("SHA-256", bytes);
  return toHex(new Uint8Array(hash));
}, "sha256Hex");
var getRequestOrigin = /* @__PURE__ */ __name((c) => {
  const originHeader = c.req.header("origin");
  if (originHeader)
    return originHeader;
  const url = new URL(c.req.url);
  return `${url.protocol}//${url.host}`;
}, "getRequestOrigin");
var getClientIp = /* @__PURE__ */ __name((c) => {
  const cfIp = c.req.header("CF-Connecting-IP");
  if (cfIp)
    return cfIp;
  const forwarded = c.req.header("X-Forwarded-For");
  if (forwarded)
    return forwarded.split(",")[0].trim();
  return "unknown";
}, "getClientIp");
var getLoginRateLimitKey = /* @__PURE__ */ __name(async (c, email) => {
  const ip = getClientIp(c);
  return sha256Hex(`${email}|${ip}`);
}, "getLoginRateLimitKey");
var checkLoginRateLimit = /* @__PURE__ */ __name(async (db, key) => {
  await ensureLoginRateLimitTable(db);
  const now = nowTs();
  const row = await db.prepare(`
    SELECT attempts, window_start, blocked_until
    FROM login_rate_limits
    WHERE key = ?
  `).bind(key).first();
  if (!row)
    return { limited: false, retryAfterSeconds: 0 };
  if (row.blocked_until > now) {
    return { limited: true, retryAfterSeconds: row.blocked_until - now };
  }
  if (row.window_start + LOGIN_RATE_LIMIT_WINDOW_SECONDS <= now) {
    await db.prepare(`
      UPDATE login_rate_limits
      SET attempts = 0, window_start = ?, blocked_until = 0, updated_at = ?
      WHERE key = ?
    `).bind(now, now, key).run();
  }
  return { limited: false, retryAfterSeconds: 0 };
}, "checkLoginRateLimit");
var recordLoginFailure = /* @__PURE__ */ __name(async (db, key) => {
  await ensureLoginRateLimitTable(db);
  const now = nowTs();
  const row = await db.prepare(`
    SELECT attempts, window_start
    FROM login_rate_limits
    WHERE key = ?
  `).bind(key).first();
  let attempts = 0;
  let windowStart = now;
  if (row && row.window_start + LOGIN_RATE_LIMIT_WINDOW_SECONDS > now) {
    attempts = row.attempts;
    windowStart = row.window_start;
  }
  attempts += 1;
  const blockedUntil = attempts >= LOGIN_RATE_LIMIT_MAX_ATTEMPTS ? now + LOGIN_RATE_LIMIT_BLOCK_SECONDS : 0;
  await db.prepare(`
    INSERT INTO login_rate_limits (key, attempts, window_start, blocked_until, updated_at)
    VALUES (?, ?, ?, ?, ?)
    ON CONFLICT(key) DO UPDATE SET
      attempts = excluded.attempts,
      window_start = excluded.window_start,
      blocked_until = excluded.blocked_until,
      updated_at = excluded.updated_at
  `).bind(key, attempts, windowStart, blockedUntil, now).run();
  return blockedUntil > now ? blockedUntil - now : 0;
}, "recordLoginFailure");
var clearLoginRateLimit = /* @__PURE__ */ __name(async (db, key) => {
  await ensureLoginRateLimitTable(db);
  await db.prepare("DELETE FROM login_rate_limits WHERE key = ?").bind(key).run();
}, "clearLoginRateLimit");
var isTrustedOrigin = /* @__PURE__ */ __name((c) => {
  const origin = c.req.header("origin");
  if (!origin)
    return true;
  try {
    const requestUrl = new URL(c.req.url);
    const originUrl = new URL(origin);
    if (originUrl.origin === `${requestUrl.protocol}//${requestUrl.host}`)
      return true;
    return TRUSTED_ORIGIN_HOSTS.has(originUrl.host);
  } catch {
    return false;
  }
}, "isTrustedOrigin");
var sendEmailViaResend = /* @__PURE__ */ __name(async (input) => {
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${input.apiKey}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      from: input.from,
      to: [input.to],
      subject: input.subject,
      html: input.html,
      text: input.text
    })
  });
  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Resend request failed (${response.status}): ${errorText}`);
  }
}, "sendEmailViaResend");
var getResendFromAddress = /* @__PURE__ */ __name((env) => {
  return env.RESEND_FROM_EMAIL || "onboarding@resend.dev";
}, "getResendFromAddress");
var encodeStripeFormBody = /* @__PURE__ */ __name((values) => {
  const params = new URLSearchParams();
  Object.entries(values).forEach(([key, value]) => {
    if (value === void 0)
      return;
    params.append(key, String(value));
  });
  return params.toString();
}, "encodeStripeFormBody");
var stripeApiRequest = /* @__PURE__ */ __name(async (secretKey, method, path, formValues) => {
  const hasBody = Boolean(formValues && Object.keys(formValues).length > 0);
  const response = await fetch(`https://api.stripe.com/v1${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${secretKey}`,
      ...hasBody ? { "Content-Type": "application/x-www-form-urlencoded" } : {}
    },
    body: hasBody ? encodeStripeFormBody(formValues) : void 0
  });
  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Stripe API request failed (${response.status}): ${errorText}`);
  }
  return response.json();
}, "stripeApiRequest");
var verifyStripeWebhookSignature = /* @__PURE__ */ __name(async (signatureHeader, rawBody, webhookSecret) => {
  const pairs = signatureHeader.split(",").map((segment) => segment.trim().split("="));
  let timestamp = null;
  let signatureV1 = null;
  for (const [key2, value] of pairs) {
    if (key2 === "t")
      timestamp = value;
    if (key2 === "v1")
      signatureV1 = value;
  }
  if (!timestamp || !signatureV1)
    return false;
  const signedPayload = `${timestamp}.${rawBody}`;
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(webhookSecret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const digest = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(signedPayload));
  const expectedSignature = toHex(new Uint8Array(digest));
  if (expectedSignature.length !== signatureV1.length)
    return false;
  let mismatch = 0;
  for (let i = 0; i < expectedSignature.length; i++) {
    mismatch |= expectedSignature.charCodeAt(i) ^ signatureV1.charCodeAt(i);
  }
  const webhookTimestamp = Number(timestamp);
  const fresh = Number.isFinite(webhookTimestamp) && Math.abs(nowTs() - webhookTimestamp) <= 300;
  return mismatch === 0 && fresh;
}, "verifyStripeWebhookSignature");
async function logCreditTransaction(db, userId, amount, type, description) {
  await db.prepare(`
    INSERT INTO credit_transactions (id, user_id, amount, type, description, created_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `).bind(generateId(), userId, amount, type, description, nowTs()).run();
}
__name(logCreditTransaction, "logCreditTransaction");
async function getDistinctFeatureUsageCount(db, userId, featureType, sinceTs) {
  const row = await db.prepare(`
    SELECT COUNT(*) as count
    FROM (
      SELECT feature_id
      FROM feature_usage
      WHERE user_id = ? AND feature_type = ? AND created_at >= ?
      GROUP BY feature_id
    )
  `).bind(userId, featureType, sinceTs).first();
  return Number(row?.count ?? 0);
}
__name(getDistinctFeatureUsageCount, "getDistinctFeatureUsageCount");
async function hasUsedFeatureInWindow(db, userId, featureType, featureId, sinceTs) {
  const row = await db.prepare(`
    SELECT 1 as found
    FROM feature_usage
    WHERE user_id = ? AND feature_type = ? AND feature_id = ? AND created_at >= ?
    LIMIT 1
  `).bind(userId, featureType, featureId, sinceTs).first();
  return Boolean(row?.found);
}
__name(hasUsedFeatureInWindow, "hasUsedFeatureInWindow");
function toPatternWorkbenchDto(row) {
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    canonical_form_latex: row.canonical_form_latex,
    identification_signal: row.identification_signal,
    frequency: row.frequency,
    strategy: safeParseJson(row.strategy_json, {}),
    exam_references: safeParseJson(row.exam_references_json, []),
    related_techniques: safeParseJson(row.related_techniques_json, []),
    workbench: safeParseJson(row.workbench_json, {}),
    variant_drills: safeParseJson(row.variant_drills_json, []),
    source_meta: safeParseJson(row.source_meta_json, {}),
    tutor: safeParseJson(row.tutor_json, null),
    updated_at: row.updated_at
  };
}
__name(toPatternWorkbenchDto, "toPatternWorkbenchDto");
async function seedPatternWorkbenchCatalog(db, courseId = "calc2") {
  await ensurePatternWorkbenchTable(db);
  const seedPatterns = PATTERN_WORKBENCH_SEED;
  for (const pattern of seedPatterns) {
    await db.prepare(`
      INSERT OR REPLACE INTO pattern_workbench_patterns (
        id,
        course_id,
        name,
        description,
        canonical_form_latex,
        identification_signal,
        frequency,
        strategy_json,
        exam_references_json,
        related_techniques_json,
        workbench_json,
        variant_drills_json,
        source_meta_json,
        tutor_json,
        updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
    `).bind(
      pattern.id,
      courseId,
      pattern.name,
      pattern.description,
      pattern.canonical_form_latex,
      pattern.identification_signal,
      pattern.frequency,
      JSON.stringify(pattern.strategy ?? {}),
      JSON.stringify(pattern.exam_references ?? []),
      JSON.stringify(pattern.related_techniques ?? []),
      JSON.stringify(pattern.workbench ?? {}),
      JSON.stringify(pattern.variant_drills ?? []),
      JSON.stringify(pattern.source_meta ?? {}),
      JSON.stringify(pattern.tutor ?? null)
    ).run();
  }
  return seedPatterns.length;
}
__name(seedPatternWorkbenchCatalog, "seedPatternWorkbenchCatalog");
async function ensurePatternWorkbenchSeeded(db, courseId = "calc2") {
  await ensurePatternWorkbenchTable(db);
  const countRow = await db.prepare(
    "SELECT COUNT(*) as count FROM pattern_workbench_patterns WHERE course_id = ?"
  ).bind(courseId).first();
  const seededCount = countRow?.count ?? 0;
  const readyRow = await db.prepare(
    `SELECT COUNT(*) as count
     FROM pattern_workbench_patterns
     WHERE course_id = ?
       AND workbench_json IS NOT NULL
       AND TRIM(workbench_json) != ''`
  ).bind(courseId).first();
  const readyCount = readyRow?.count ?? 0;
  if (seededCount === 0 || readyCount < PATTERN_WORKBENCH_SEED.length) {
    await seedPatternWorkbenchCatalog(db, courseId);
  }
}
__name(ensurePatternWorkbenchSeeded, "ensurePatternWorkbenchSeeded");
var setUserUnlimitedPlan = /* @__PURE__ */ __name(async (db, userId, opts) => {
  await db.prepare(`
    UPDATE users SET
      has_unlimited = 1,
      plan = 'unlimited',
      monthly_credits = ?,
      credits = CASE WHEN credits < ? THEN ? ELSE credits END,
      stripe_customer_id = COALESCE(?, stripe_customer_id),
      stripe_subscription_id = COALESCE(?, stripe_subscription_id),
      unlimited_until = ?,
      updated_at = ?
    WHERE id = ?
  `).bind(
    PLAN_CREDITS.unlimited,
    PLAN_CREDITS.unlimited,
    PLAN_CREDITS.unlimited,
    opts?.customerId ?? null,
    opts?.subscriptionId ?? null,
    nowTs() + 30 * 24 * 3600,
    nowTs(),
    userId
  ).run();
  await db.prepare(`
    INSERT INTO credit_transactions (id, user_id, amount, type, description, created_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `).bind(
    crypto.randomUUID(),
    userId,
    0,
    "subscription_activated",
    opts?.source || "Unlimited subscription activated",
    nowTs()
  ).run();
}, "setUserUnlimitedPlan");
var setUserStarterPlan = /* @__PURE__ */ __name(async (db, userId, opts) => {
  await db.prepare(`
    UPDATE users SET
      has_unlimited = 0,
      plan = 'starter',
      monthly_credits = ?,
      credits = CASE WHEN credits < ? THEN ? ELSE credits END,
      stripe_customer_id = COALESCE(?, stripe_customer_id),
      stripe_subscription_id = COALESCE(?, stripe_subscription_id),
      unlimited_until = NULL,
      updated_at = ?
    WHERE id = ?
  `).bind(
    PLAN_CREDITS.starter,
    PLAN_CREDITS.starter,
    PLAN_CREDITS.starter,
    opts?.customerId ?? null,
    opts?.subscriptionId ?? null,
    nowTs(),
    userId
  ).run();
  await db.prepare(`
    INSERT INTO credit_transactions (id, user_id, amount, type, description, created_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `).bind(
    crypto.randomUUID(),
    userId,
    0,
    "subscription_activated",
    opts?.source || "Starter subscription activated",
    nowTs()
  ).run();
}, "setUserStarterPlan");
var setUserPaidPlan = /* @__PURE__ */ __name(async (db, userId, plan, opts) => {
  if (plan === "starter") {
    await setUserStarterPlan(db, userId, opts);
    return;
  }
  await setUserUnlimitedPlan(db, userId, opts);
}, "setUserPaidPlan");
var setUserFreePlan = /* @__PURE__ */ __name(async (db, userId) => {
  await db.prepare(`
    UPDATE users SET
      has_unlimited = 0,
      plan = 'free',
      monthly_credits = ?,
      stripe_subscription_id = NULL,
      unlimited_until = NULL,
      updated_at = ?
    WHERE id = ?
  `).bind(PLAN_CREDITS.free, nowTs(), userId).run();
}, "setUserFreePlan");
var chargeCredits = /* @__PURE__ */ __name(async (db, userId, amount, type, description) => {
  const userCheck = await db.prepare("SELECT has_unlimited FROM users WHERE id = ?").bind(userId).first();
  if (userCheck?.has_unlimited) {
    return { ok: true, transactionId: crypto.randomUUID(), creditsRemaining: 999999 };
  }
  if (amount <= 0) {
    const current = await db.prepare("SELECT credits FROM users WHERE id = ?").bind(userId).first();
    return { ok: true, transactionId: crypto.randomUUID(), creditsRemaining: current?.credits ?? 0 };
  }
  const now = nowTs();
  const updateResult = await db.prepare(`
    UPDATE users
    SET credits = credits - ?, updated_at = ?
    WHERE id = ? AND credits >= ?
  `).bind(amount, now, userId, amount).run();
  const changes = Number(updateResult?.meta?.changes ?? 0);
  if (changes < 1) {
    return { ok: false, reason: "insufficient" };
  }
  const transactionId = crypto.randomUUID();
  try {
    await db.prepare(`
      INSERT INTO credit_transactions (id, user_id, amount, type, description, created_at)
      VALUES (?, ?, ?, ?, ?, ?)
    `).bind(transactionId, userId, -amount, type, description, now).run();
  } catch (error) {
    console.error("Failed to record debit transaction; refunding debit automatically:", error);
    await db.prepare("UPDATE users SET credits = credits + ?, updated_at = ? WHERE id = ?").bind(amount, nowTs(), userId).run();
    return { ok: false, reason: "failed" };
  }
  const balance = await db.prepare("SELECT credits FROM users WHERE id = ?").bind(userId).first();
  return { ok: true, transactionId, creditsRemaining: balance?.credits ?? 0 };
}, "chargeCredits");
var refundCredits = /* @__PURE__ */ __name(async (db, userId, amount, reason, sourceTransactionId) => {
  if (amount <= 0)
    return null;
  const now = nowTs();
  await db.prepare("UPDATE users SET credits = credits + ?, updated_at = ? WHERE id = ?").bind(amount, now, userId).run();
  const description = sourceTransactionId ? `Refund: ${reason} (source ${sourceTransactionId})` : `Refund: ${reason}`;
  await db.prepare(`
    INSERT INTO credit_transactions (id, user_id, amount, type, description, created_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `).bind(crypto.randomUUID(), userId, amount, "credit_refund", description, now).run();
  const balance = await db.prepare("SELECT credits FROM users WHERE id = ?").bind(userId).first();
  return balance?.credits ?? null;
}, "refundCredits");
var ensureMonthlyCredits = /* @__PURE__ */ __name(async (db, userId) => {
  const user = await db.prepare("SELECT * FROM users WHERE id = ?").bind(userId).first();
  if (!user)
    return null;
  if (user.has_unlimited || user.plan === "unlimited")
    return user;
  const resetAt = user.credits_reset_at ?? 0;
  if (resetAt && resetAt > nowTs())
    return user;
  const nextReset = nowTs() + 30 * 24 * 3600;
  const monthlyCredits = user.monthly_credits ?? PLAN_CREDITS.free;
  await db.prepare("UPDATE users SET credits = ?, credits_reset_at = ? WHERE id = ?").bind(monthlyCredits, nextReset, userId).run();
  return { ...user, credits: monthlyCredits, credits_reset_at: nextReset };
}, "ensureMonthlyCredits");
var isUnlimitedPlan = /* @__PURE__ */ __name((user) => {
  if (!user)
    return false;
  if (user.has_unlimited || user.plan === "unlimited")
    return true;
  if (user.unlimited_until && user.unlimited_until > nowTs())
    return true;
  return false;
}, "isUnlimitedPlan");
var clampMidtermQuestionCount = /* @__PURE__ */ __name((value) => {
  return Math.max(1, Math.min(25, Math.round(value)));
}, "clampMidtermQuestionCount");
var resolveEffectivePlan = /* @__PURE__ */ __name((user) => {
  if (isUnlimitedPlan(user))
    return "unlimited";
  if (user?.plan === "starter")
    return "starter";
  return "free";
}, "resolveEffectivePlan");
var planHasAccess = /* @__PURE__ */ __name((current, required) => {
  return PLAN_RANK[current] >= PLAN_RANK[required];
}, "planHasAccess");
var assertFeatureAccess = /* @__PURE__ */ __name((c, user, feature) => {
  const requirement = FEATURE_REQUIREMENTS[feature];
  const currentPlan = resolveEffectivePlan(user);
  const allowed = planHasAccess(currentPlan, requirement.requiredPlan);
  const env = c.env.ENVIRONMENT ?? "development";
  if (env !== "production") {
    c.header("x-entitlement-feature", feature);
    c.header("x-entitlement-current-plan", currentPlan);
    c.header("x-entitlement-required-plan", requirement.requiredPlan);
    c.header("x-entitlement-allowed", allowed ? "1" : "0");
  }
  if (allowed)
    return null;
  return c.json(
    {
      error: "Upgrade required",
      code: "FEATURE_LOCKED",
      feature,
      message: requirement.message,
      current_plan: currentPlan,
      required_plan: requirement.requiredPlan,
      upgrade_path: "/upgrade"
    },
    402
  );
}, "assertFeatureAccess");
var insufficientCreditsResponse = /* @__PURE__ */ __name((c, user, creditsNeeded, action) => {
  const available = Number(user?.credits ?? 0);
  const currentPlan = resolveEffectivePlan(user);
  const env = c.env.ENVIRONMENT ?? "development";
  if (env !== "production") {
    c.header("x-entitlement-action", action);
    c.header("x-entitlement-current-plan", currentPlan);
    c.header("x-entitlement-credits-needed", String(creditsNeeded));
    c.header("x-entitlement-credits-available", String(available));
    c.header("x-entitlement-allowed", "0");
  }
  return c.json(
    {
      error: "Insufficient credits",
      code: "INSUFFICIENT_CREDITS",
      message: `You need ${creditsNeeded} credits but only have ${available}.`,
      action,
      credits_needed: creditsNeeded,
      credits_available: available,
      current_plan: currentPlan,
      upgrade_path: "/upgrade"
    },
    402
  );
}, "insufficientCreditsResponse");
var assertEntitled = /* @__PURE__ */ __name((c, user, options) => {
  if (options.feature) {
    const featureGate = assertFeatureAccess(c, user, options.feature);
    if (featureGate)
      return featureGate;
  }
  const creditsNeeded = Math.max(0, Number(options.creditsNeeded ?? 0));
  if (creditsNeeded > 0 && !isUnlimitedPlan(user) && Number(user?.credits ?? 0) < creditsNeeded) {
    return insufficientCreditsResponse(c, user, creditsNeeded, options.action);
  }
  return null;
}, "assertEntitled");
var getMidtermFeatureRequirement = /* @__PURE__ */ __name((config, fallbackPresetId) => {
  const presetId = typeof config?.id === "string" && config.id.length > 0 ? config.id : typeof fallbackPresetId === "string" ? fallbackPresetId : "";
  if (!presetId)
    return null;
  if (presetId === "past_exam" || config && config.examId) {
    return "midterm_archive";
  }
  if (presetId === "quick" || presetId === "easy" || presetId === "medium" || presetId === "hard") {
    return null;
  }
  if (presetId === "past_exam") {
    return "midterm_archive";
  }
  if (presetId === "standard" || presetId === "deep" || presetId === "balanced" || presetId === "cram" || presetId === "weakness" || presetId === "technique" || presetId === "exam" || presetId === "comprehensive") {
    return "midterm_extended_presets";
  }
  return "midterm_custom_weighting";
}, "getMidtermFeatureRequirement");
var resolveMidtermCreditCost = /* @__PURE__ */ __name((presetId) => {
  const mapped = MIDTERM_PRESET_DEFAULTS[presetId]?.creditCost;
  if (typeof mapped === "number")
    return mapped;
  return 3;
}, "resolveMidtermCreditCost");
var resolveMidtermQuestionCount = /* @__PURE__ */ __name((presetId, requestedCount) => {
  const mapped = MIDTERM_PRESET_DEFAULTS[presetId]?.questionCount;
  const parsed = Number(requestedCount);
  if (Number.isFinite(parsed) && parsed > 0) {
    return clampMidtermQuestionCount(parsed);
  }
  if (typeof mapped === "number")
    return clampMidtermQuestionCount(mapped);
  return 8;
}, "resolveMidtermQuestionCount");

// worker/src/lib/topicAnalysis.ts
function detectPatterns(questions, totalExams) {
  const patterns = [
    {
      pattern_id: "cyclic_ibp_exp_trig",
      name: "Cyclic IBP with exp/trig",
      canonical_form: "\u222B e^{ax} sin(bx) dx or \u222B e^{ax} cos(bx) dx",
      regex: /e\^\{?[^}]*\}?.*\\sin|e\^\{?[^}]*\}?.*\\cos|\\sin.*e\^|\\cos.*e\^/i,
      count: 0,
      examples: []
    },
    {
      pattern_id: "ibp_log_polynomial",
      name: "IBP with logarithmic",
      canonical_form: "\u222B x^n ln(x) dx",
      regex: /\\ln|log.*x\^|x\^.*\\ln/i,
      count: 0,
      examples: []
    },
    {
      pattern_id: "inverse_trig",
      name: "Inverse trigonometric",
      canonical_form: "\u222B involving arctan, arcsin, arccos",
      regex: /\\arctan|\\arcsin|\\arccos|\\tan\^\{-1\}|\\sin\^\{-1\}|\\cos\^\{-1\}/i,
      count: 0,
      examples: []
    },
    {
      pattern_id: "trig_identity",
      name: "Trigonometric identity",
      canonical_form: "sin\xB2(x), cos\xB2(x), tan\xB2(x) using identities",
      regex: /sin\^2|cos\^2|tan\^2|sin²|cos²|tan²/i,
      count: 0,
      examples: []
    },
    {
      pattern_id: "partial_fractions",
      name: "Partial fraction decomposition",
      canonical_form: "\u222B P(x)/Q(x) dx with factoring",
      regex: /frac\{[^}]+\}\{[^}]+\}|partial fraction|decompose/i,
      count: 0,
      examples: []
    }
  ];
  questions.forEach((question) => {
    const text = question.question_text || "";
    patterns.forEach((pattern) => {
      if (pattern.regex.test(text) && pattern.examples.length < 2) {
        pattern.count += 1;
        pattern.examples.push(question.id);
      }
    });
  });
  return patterns.filter((pattern) => pattern.count > 0).map((pattern) => ({
    pattern_id: pattern.pattern_id,
    name: pattern.name,
    canonical_form: pattern.canonical_form,
    appearance_count: pattern.count,
    appearance_rate: Math.round(pattern.count / totalExams * 100) / 100,
    example_question_ids: pattern.examples
  })).sort((a, b) => b.appearance_count - a.appearance_count).slice(0, 5);
}
__name(detectPatterns, "detectPatterns");
function generateQuestionTypes(topicId, patterns) {
  const typeMap = {
    integration_by_parts: [
      "Evaluate \u222B x^n e^{ax} dx using IBP",
      "Evaluate \u222B e^{ax} sin(bx) dx (cyclic IBP)",
      "Evaluate \u222B x^n ln(x) dx with u = ln(x)"
    ],
    trig_integrals: [
      "Evaluate \u222B sin^n(x) cos^m(x) dx",
      "Evaluate \u222B tan^n(x) sec^m(x) dx",
      "Use trig identities to simplify and integrate"
    ],
    trig_substitution: [
      "Evaluate \u222B involving \u221A(a\xB2 - x\xB2) using x = a sin(\u03B8)",
      "Evaluate \u222B involving \u221A(a\xB2 + x\xB2) using x = a tan(\u03B8)",
      "Evaluate \u222B involving \u221A(x\xB2 - a\xB2) using x = a sec(\u03B8)"
    ],
    partial_fractions: [
      "Decompose and integrate rational function P(x)/Q(x)",
      "Evaluate \u222B with repeated linear factors",
      "Evaluate \u222B with irreducible quadratic factors"
    ],
    improper_integrals: [
      "Evaluate integral with infinite bound",
      "Evaluate integral with discontinuity",
      "Determine convergence using comparison test"
    ],
    sequences: [
      "Find limit of sequence a_n",
      "Determine if sequence is monotonic",
      "Find recursive formula"
    ],
    series_convergence: [
      "Determine convergence using ratio test",
      "Determine convergence using root test",
      "Apply comparison test for convergence"
    ],
    power_series: [
      "Find radius of convergence",
      "Find interval of convergence",
      "Represent function as power series"
    ],
    taylor_series: [
      "Find Taylor series expansion",
      "Estimate using Taylor polynomial",
      "Find Maclaurin series"
    ]
  };
  const defaults = [
    "Evaluate the integral using appropriate technique",
    "Simplify and solve step by step",
    "Apply the fundamental approach for this topic"
  ];
  return typeMap[topicId] || patterns.map((pattern) => pattern.name) || defaults;
}
__name(generateQuestionTypes, "generateQuestionTypes");
var TOPIC_STATIC_CONTENT_MAP = {
  integration_by_parts: {
    description: "Integration by Parts (IBP) is used when integrating products of functions. Master choosing u and dv using the LIATE rule, and recognize cyclic patterns that require solving for the original integral.",
    pitfalls: [
      "Incorrect u/dv choice leads to harder algebra instead of simplification",
      "Missing the cyclic pattern and not solving for the original integral",
      "Sign errors when applying the IBP formula repeatedly",
      "Forgetting to include the constant of integration"
    ],
    study_strategy: [
      "Master LIATE rule for choosing u: Logs, Inverse trig, Algebraic, Trig, Exponentials",
      "Practice cyclic IBP until you can solve in 2-3 passes without algebra errors",
      "Start with standard forms: x^n e^x, x^n ln(x), e^x sin(x) before variations",
      "Time yourself: aim for 8-12 minutes per problem"
    ],
    confidence_checklist: [
      "Can identify IBP applicability in \u226410 seconds",
      "Can apply LIATE rule correctly without hesitation",
      "Can solve cyclic IBP (exp/trig) without algebra errors",
      "Average time per problem \u2264 10 minutes",
      "Can handle variations with substitution first"
    ]
  },
  trig_integrals: {
    description: "Trigonometric integrals involve integrating powers of sine, cosine, tangent, and secant. Key techniques include using identities, u-substitution, and reduction formulas.",
    pitfalls: [
      "Choosing wrong identity for the power combination",
      "Missing u-substitution opportunity with sin/cos pairs",
      "Incorrect handling of odd/even powers",
      "Forgetting to convert tan/sec to sin/cos when stuck"
    ],
    study_strategy: [
      "Memorize key identities: sin\xB2 + cos\xB2 = 1, 1 + tan\xB2 = sec\xB2",
      "Learn the pattern: odd power \u2192 save one factor, even power \u2192 use identity",
      "Practice converting between tan/sec and sin/cos forms",
      "Master the standard integrals: \u222B tan(x), \u222B sec(x), \u222B sec\xB3(x)"
    ],
    confidence_checklist: [
      "Can identify which identity to use in \u22645 seconds",
      "Can handle both odd and even power combinations",
      "Know when to convert tan/sec to sin/cos",
      "Have memorized standard trig integrals",
      "Can complete problem in 8-12 minutes"
    ]
  },
  trig_substitution: {
    description: "Trigonometric substitution handles integrals containing \u221A(a\xB2-x\xB2), \u221A(a\xB2+x\xB2), or \u221A(x\xB2-a\xB2). The key is recognizing the form and applying the correct substitution.",
    pitfalls: [
      "Using wrong substitution for the radical form",
      "Algebra errors when simplifying after substitution",
      "Forgetting to convert back to original variable",
      "Not completing the square when necessary"
    ],
    study_strategy: [
      "Memorize the three forms: \u221A(a\xB2-x\xB2)\u2192x=a sin \u03B8, \u221A(a\xB2+x\xB2)\u2192x=a tan \u03B8, \u221A(x\xB2-a\xB2)\u2192x=a sec \u03B8",
      "Practice drawing the reference triangle for each substitution",
      "Master simplifying \u221A(expression)\xB2 = |expression| handling",
      "Learn when completing the square is needed first"
    ],
    confidence_checklist: [
      "Can identify which substitution to use immediately",
      "Can draw reference triangle quickly",
      "Can handle dx conversion without errors",
      "Remember to convert back to original variable",
      "Can handle completing the square when needed"
    ]
  },
  partial_fractions: {
    description: "Partial fraction decomposition breaks complex rational functions into simpler fractions that can be integrated directly. Essential for rational functions where denominator degree > numerator degree.",
    pitfalls: [
      "Not ensuring proper rational function (degree check) first",
      "Algebra errors in solving for coefficients",
      "Missing repeated factor cases",
      "Incorrect handling of irreducible quadratics"
    ],
    study_strategy: [
      "Always check: if deg(num) \u2265 deg(den), do long division first",
      "Master factoring denominator completely",
      "Learn the pattern for repeated linear factors: A/(x-a) + B/(x-a)\xB2 + ...",
      "Practice cover-up method for simple linear factors"
    ],
    confidence_checklist: [
      "Remember to check degree and do long division if needed",
      "Can factor denominators completely",
      "Can set up partial fraction form correctly",
      "Can solve for coefficients efficiently",
      "Can handle repeated and irreducible cases"
    ]
  },
  improper_integrals: {
    description: "Improper integrals involve infinite limits of integration or integrands with infinite discontinuities. Understanding convergence tests is crucial for determining if the integral exists.",
    pitfalls: [
      "Treating infinite limit like finite - not using limits",
      "Missing discontinuity within integration interval",
      "Wrong comparison function for convergence tests",
      "Forgetting p-test: \u222B\u2081^\u221E 1/x^p converges iff p > 1"
    ],
    study_strategy: [
      "Always rewrite as limit first: \u221E becomes lim(t\u2192\u221E)",
      "Split integral at discontinuities before evaluating",
      "Master p-test for comparison: know when 1/x^p converges",
      "Practice direct comparison vs limit comparison test"
    ],
    confidence_checklist: [
      "Always rewrite improper integrals using limits",
      "Can identify and split at discontinuities",
      "Have p-test memorized forward and backward",
      "Can choose appropriate comparison functions",
      "Know when integral diverges vs converges"
    ]
  },
  directly_integrable_de: {
    description: "Directly integrable differential equations are the simplest type where dy/dx = f(x). Solve by direct integration: y = \u222Bf(x)dx. Often a quick point-gainer if you recognize the form.",
    pitfalls: [
      "Forgetting the +C constant of integration",
      "Not recognizing the equation is directly integrable",
      "Misreading dy/dx as a product instead of derivative notation",
      "Algebra errors when simplifying the integrated result"
    ],
    study_strategy: [
      "Recognize form: if RHS depends only on x, integrate directly",
      "Always include +C and apply initial conditions if given",
      "Practice converting from different notations (y', dy/dx, Dy)",
      "Verify solution by differentiating back"
    ],
    confidence_checklist: [
      "Can recognize directly integrable form immediately",
      "Apply integration techniques from Ch 3 correctly",
      "Always include constant of integration",
      "Can apply initial conditions to find C",
      "Can verify by substitution back into original equation"
    ]
  },
  separable_de: {
    description: "Separable DEs can be written as dy/dx = g(x)h(y), allowing separation of variables. Move all y terms to one side, all x terms to the other, then integrate both sides.",
    pitfalls: [
      "Missing solutions where h(y) = 0 (equilibrium solutions)",
      "Algebra errors during separation",
      "Forgetting absolute values in logarithms",
      "Not checking if the equation is actually separable"
    ],
    study_strategy: [
      "Always check: can I write as (1/h(y))dy = g(x)dx?",
      "Factor carefully to identify separable form",
      "Check for equilibrium solutions before separating",
      "Practice verifying by substitution back into original DE"
    ],
    confidence_checklist: [
      "Can identify separable form quickly",
      "Remember to check for equilibrium solutions",
      "Can handle absolute values in ln correctly",
      "Can solve for y explicitly when possible",
      "Can apply initial conditions to find C"
    ]
  },
  first_order_linear_de: {
    description: "First-order linear DEs have form dy/dx + P(x)y = Q(x). Solve using integrating factor \u03BC(x) = e^\u222BP(x)dx. Multiplying through makes the left side a product rule derivative.",
    pitfalls: [
      "Forgetting to put equation in standard form first",
      "Sign error in identifying P(x)",
      "Not including the integrating factor on both sides",
      "Forgetting +C when integrating the RHS"
    ],
    study_strategy: [
      "Always rewrite in standard form: y' + P(x)y = Q(x)",
      "Compute \u03BC(x) = e^\u222BP(x)dx carefully (can drop +C here)",
      "Recognize that (\u03BCy)' = \u03BCQ after multiplying through",
      "Practice the full method until it's automatic"
    ],
    confidence_checklist: [
      "Can identify first-order linear form",
      "Can put equation in standard form correctly",
      "Can compute integrating factor without errors",
      "Can apply the product rule in reverse",
      "Can solve for y and apply initial conditions"
    ]
  }
};
function getTopicStaticContent(topicId) {
  return TOPIC_STATIC_CONTENT_MAP[topicId] || {
    description: `Study guide for ${topicId}.`,
    pitfalls: ["Practice common error patterns", "Check your algebra carefully"],
    study_strategy: ["Review fundamental concepts", "Practice with past exam questions"],
    confidence_checklist: ["Can solve basic problems", "Can handle exam-level difficulty"]
  };
}
__name(getTopicStaticContent, "getTopicStaticContent");
async function getCrossTopicLinks(db, topicId, questions) {
  if (questions.length === 0)
    return [];
  const examIds = [...new Set(questions.map((question) => question.exam_id).filter(Boolean))];
  if (examIds.length === 0)
    return [];
  const placeholders = examIds.map(() => "?").join(",");
  const coappearing = await db.prepare(`
    SELECT q.topic_id, COUNT(DISTINCT q.exam_id) as coappear_count
    FROM exam_questions q
    WHERE q.exam_id IN (${placeholders})
    AND q.topic_id != ?
    AND q.topic_id IS NOT NULL
    GROUP BY q.topic_id
  `).bind(...examIds, topicId).all();
  return (coappearing.results ?? []).map((row) => ({
    topic_id: row.topic_id,
    coappear_rate: Math.round(row.coappear_count / examIds.length * 100) / 100
  })).sort((a, b) => b.coappear_rate - a.coappear_rate).slice(0, 5);
}
__name(getCrossTopicLinks, "getCrossTopicLinks");

// worker/src/routes/adminManagement.ts
function registerAdminManagementRoutes(app2, deps) {
  const { requireAdmin: requireAdmin2, nowTs: nowTs2, sendEmailViaResend: sendEmailViaResend2, getResendFromAddress: getResendFromAddress2, logCreditTransaction: logCreditTransaction2 } = deps;
  app2.get("/api/admin/contact-forms", requireAdmin2, async (c) => {
    try {
      const db = c.env.DB;
      const query = c.req.query();
      const page = Math.max(1, parseInt(query.page || "1", 10));
      const limit = Math.min(100, Math.max(1, parseInt(query.limit || "20", 10)));
      const offset = (page - 1) * limit;
      const status = query.status;
      const search = query.search;
      const conditions = [];
      const params = [];
      if (status && ["new", "read", "replied"].includes(status)) {
        conditions.push("status = ?");
        params.push(status);
      }
      if (search) {
        conditions.push("(name LIKE ? OR email LIKE ? OR subject LIKE ? OR message LIKE ?)");
        const searchPattern = `%${search}%`;
        params.push(searchPattern, searchPattern, searchPattern, searchPattern);
      }
      const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
      const countQuery = `SELECT COUNT(*) as total FROM contact_submissions ${whereClause}`;
      const countResult = await db.prepare(countQuery).bind(...params).first();
      const total = countResult?.total || 0;
      const selectParams = [...params, limit, offset];
      const submissions = await db.prepare(`
      SELECT
        id,
        name,
        email,
        subject,
        message,
        page_url,
        status,
        created_at,
        replied_at,
        replied_by,
        reply_message
      FROM contact_submissions
      ${whereClause}
      ORDER BY created_at DESC
      LIMIT ? OFFSET ?
    `).bind(...selectParams).all();
      return c.json({
        submissions: submissions.results || [],
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
          pages: Math.ceil(total / limit)
        }
      });
    } catch (error) {
      console.error("List contact forms error:", error);
      return c.json({ error: "Failed to fetch contact form submissions" }, 500);
    }
  });
  app2.get("/api/admin/contact-forms/:id", requireAdmin2, async (c) => {
    try {
      const db = c.env.DB;
      const id = c.req.param("id");
      const submission = await db.prepare(`
      SELECT
        id,
        name,
        email,
        subject,
        message,
        page_url,
        user_agent,
        status,
        created_at,
        replied_at,
        replied_by,
        reply_message
      FROM contact_submissions
      WHERE id = ?
    `).bind(id).first();
      if (!submission) {
        return c.json({ error: "Contact form submission not found" }, 404);
      }
      if (submission.status === "new") {
        await db.prepare(`
        UPDATE contact_submissions
        SET status = 'read'
        WHERE id = ?
      `).bind(id).run();
        submission.status = "read";
      }
      return c.json({ submission });
    } catch (error) {
      console.error("Get contact form error:", error);
      return c.json({ error: "Failed to fetch contact form submission" }, 500);
    }
  });
  app2.put("/api/admin/contact-forms/:id/reply", requireAdmin2, async (c) => {
    try {
      const db = c.env.DB;
      const id = c.req.param("id");
      const body = await c.req.json();
      if (!body.reply_message || body.reply_message.trim().length === 0) {
        return c.json({ error: "Reply message is required" }, 400);
      }
      const replyMessage = body.reply_message.trim();
      const submission = await db.prepare(`
      SELECT id, email, subject, name FROM contact_submissions WHERE id = ?
    `).bind(id).first();
      if (!submission) {
        return c.json({ error: "Contact form submission not found" }, 404);
      }
      const escapeHtml = /* @__PURE__ */ __name((value) => value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;"), "escapeHtml");
      let emailSent = false;
      let warning = null;
      const hasResendKey = typeof c.env.RESEND_API_KEY === "string" && c.env.RESEND_API_KEY.trim().length > 0;
      if (hasResendKey) {
        const safeName = escapeHtml(submission.name || "there");
        const safeReply = escapeHtml(replyMessage).replaceAll("\n", "<br/>");
        const subjectPrefix = submission.subject?.trim() ? `Re: ${submission.subject.trim()}` : "Re: Your Arkived contact submission";
        try {
          await sendEmailViaResend2({
            apiKey: c.env.RESEND_API_KEY,
            from: getResendFromAddress2(c.env),
            to: submission.email,
            subject: subjectPrefix,
            html: `
              <p>Hi ${safeName},</p>
              <p>Thanks for contacting Arkived. Here is our reply:</p>
              <div style="padding:12px;border-left:3px solid #1E3A5F;background:#F5F1E8;">
                ${safeReply}
              </div>
              <p style="margin-top:16px;">Best,<br/>Arkived Support</p>
            `,
            text: `Hi ${submission.name || "there"},

Thanks for contacting Arkived. Here is our reply:

${replyMessage}

Best,
Arkived Support`
          });
          emailSent = true;
        } catch (emailError) {
          console.error("Contact form reply email delivery failed:", emailError);
          return c.json({ error: "Reply email failed to send. Submission was not updated. Please retry." }, 502);
        }
      } else {
        warning = "Reply saved, but RESEND_API_KEY is not configured so no email was sent.";
      }
      const repliedAt = (/* @__PURE__ */ new Date()).toISOString();
      const repliedBy = c.get("userId") || "admin";
      await db.prepare(`
      UPDATE contact_submissions
      SET
        status = 'replied',
        replied_at = ?,
        replied_by = ?,
        reply_message = ?
      WHERE id = ?
    `).bind(repliedAt, repliedBy, replyMessage, id).run();
      return c.json({
        success: true,
        message: emailSent ? "Reply sent successfully" : warning ?? "Reply recorded successfully",
        email_sent: emailSent,
        warning,
        submission: {
          id: submission.id,
          email: submission.email,
          subject: submission.subject,
          status: "replied",
          replied_at: repliedAt,
          replied_by: repliedBy,
          reply_message: replyMessage
        }
      });
    } catch (error) {
      console.error("Reply to contact form error:", error);
      return c.json({ error: "Failed to record reply" }, 500);
    }
  });
  app2.delete("/api/admin/contact-forms/:id", requireAdmin2, async (c) => {
    try {
      const db = c.env.DB;
      const id = c.req.param("id");
      const submission = await db.prepare(`
      SELECT id FROM contact_submissions WHERE id = ?
    `).bind(id).first();
      if (!submission) {
        return c.json({ error: "Contact form submission not found" }, 404);
      }
      await db.prepare("DELETE FROM contact_submissions WHERE id = ?").bind(id).run();
      return c.json({
        success: true,
        message: "Contact form submission deleted successfully"
      });
    } catch (error) {
      console.error("Delete contact form error:", error);
      return c.json({ error: "Failed to delete contact form submission" }, 500);
    }
  });
  app2.get("/api/admin/users", requireAdmin2, async (c) => {
    try {
      const db = c.env.DB;
      const page = Math.max(1, Number(c.req.query("page") ?? 1));
      const limit = Math.min(100, Math.max(1, Number(c.req.query("limit") ?? 25)));
      const offset = (page - 1) * limit;
      const search = c.req.query("search")?.trim();
      const plan = c.req.query("plan")?.trim();
      let whereClause = "WHERE 1=1";
      const params = [];
      if (search) {
        whereClause += " AND (email LIKE ? OR name LIKE ?)";
        params.push(`%${search}%`, `%${search}%`);
      }
      if (plan && ["free", "starter", "unlimited"].includes(plan)) {
        whereClause += " AND plan = ?";
        params.push(plan);
      }
      const countQuery = `SELECT COUNT(*) as total FROM users ${whereClause}`;
      const countResult = await db.prepare(countQuery).bind(...params).first();
      const total = countResult?.total ?? 0;
      const usersQuery = `
      SELECT id, email, name, credits, plan, monthly_credits, has_unlimited, unlimited_until,
             credits_reset_at, is_admin, created_at, updated_at
      FROM users ${whereClause}
      ORDER BY created_at DESC
      LIMIT ? OFFSET ?
    `;
      params.push(limit, offset);
      const users = await db.prepare(usersQuery).bind(...params).all();
      return c.json({
        users: users.results ?? [],
        pagination: { page, limit, total, totalPages: Math.ceil(total / limit) }
      });
    } catch (error) {
      console.error("List users error:", error);
      return c.json({ error: "Failed to fetch users" }, 500);
    }
  });
  app2.get("/api/admin/users/:id", requireAdmin2, async (c) => {
    try {
      const db = c.env.DB;
      const userId = c.req.param("id");
      const user = await db.prepare(`
      SELECT id, email, name, credits, plan, monthly_credits, has_unlimited, unlimited_until,
             credits_reset_at, is_admin, admin_notes, stripe_customer_id, created_at, updated_at
      FROM users WHERE id = ?
    `).bind(userId).first();
      if (!user)
        return c.json({ error: "User not found" }, 404);
      const transactions = await db.prepare(`
      SELECT id, amount, type, description, created_at
      FROM credit_transactions WHERE user_id = ?
      ORDER BY created_at DESC LIMIT 50
    `).bind(userId).all();
      const midterms = await db.prepare(`
      SELECT id, name, question_ids, completed, score, time_spent, created_at
      FROM user_midterms WHERE user_id = ?
      ORDER BY created_at DESC LIMIT 20
    `).bind(userId).all();
      return c.json({ user, transactions: transactions.results ?? [], midterms: midterms.results ?? [] });
    } catch (error) {
      console.error("Get user error:", error);
      return c.json({ error: "Failed to fetch user" }, 500);
    }
  });
  app2.put("/api/admin/users/:id", requireAdmin2, async (c) => {
    try {
      const db = c.env.DB;
      const userId = c.req.param("id");
      const body = await c.req.json();
      const existing = await db.prepare("SELECT id FROM users WHERE id = ?").bind(userId).first();
      if (!existing)
        return c.json({ error: "User not found" }, 404);
      const updates = [];
      const params = [];
      if (typeof body.credits === "number") {
        updates.push("credits = ?");
        params.push(body.credits);
      }
      if (body.plan) {
        updates.push("plan = ?");
        params.push(body.plan);
      }
      if (typeof body.is_admin === "boolean") {
        updates.push("is_admin = ?");
        params.push(body.is_admin ? 1 : 0);
      }
      if (typeof body.admin_notes === "string") {
        updates.push("admin_notes = ?");
        params.push(body.admin_notes);
      }
      if (typeof body.monthly_credits === "number") {
        updates.push("monthly_credits = ?");
        params.push(body.monthly_credits);
      }
      if (typeof body.has_unlimited === "number") {
        updates.push("has_unlimited = ?");
        params.push(body.has_unlimited);
        if (body.has_unlimited === 1) {
          updates.push("unlimited_until = ?");
          params.push(nowTs2() + 365 * 24 * 3600);
        }
      }
      if (updates.length === 0)
        return c.json({ error: "No fields to update" }, 400);
      updates.push("updated_at = ?");
      params.push(nowTs2());
      params.push(userId);
      await db.prepare(`UPDATE users SET ${updates.join(", ")} WHERE id = ?`).bind(...params).run();
      const updated = await db.prepare("SELECT * FROM users WHERE id = ?").bind(userId).first();
      return c.json({ success: true, user: updated });
    } catch (error) {
      console.error("Update user error:", error);
      return c.json({ error: "Failed to update user" }, 500);
    }
  });
  app2.delete("/api/admin/users/:id", requireAdmin2, async (c) => {
    try {
      const db = c.env.DB;
      const userId = c.req.param("id");
      const existing = await db.prepare("SELECT id FROM users WHERE id = ?").bind(userId).first();
      if (!existing)
        return c.json({ error: "User not found" }, 404);
      await db.prepare("DELETE FROM users WHERE id = ?").bind(userId).run();
      return c.json({ success: true, message: "User deleted" });
    } catch (error) {
      console.error("Delete user error:", error);
      return c.json({ error: "Failed to delete user" }, 500);
    }
  });
  app2.post("/api/admin/users/:id/credits", requireAdmin2, async (c) => {
    try {
      const db = c.env.DB;
      const userId = c.req.param("id");
      const body = await c.req.json();
      if (typeof body.amount !== "number" || !body.reason) {
        return c.json({ error: "Amount and reason required" }, 400);
      }
      const user = await db.prepare("SELECT credits FROM users WHERE id = ?").bind(userId).first();
      if (!user)
        return c.json({ error: "User not found" }, 404);
      const newCredits = Math.max(0, user.credits + body.amount);
      await db.prepare("UPDATE users SET credits = ?, updated_at = ? WHERE id = ?").bind(newCredits, nowTs2(), userId).run();
      await logCreditTransaction2(db, userId, body.amount, "admin_adjustment", body.reason);
      return c.json({ success: true, credits: newCredits, adjustment: body.amount });
    } catch (error) {
      console.error("Adjust credits error:", error);
      return c.json({ error: "Failed to adjust credits" }, 500);
    }
  });
  app2.get("/api/admin/system/health", requireAdmin2, async (c) => {
    try {
      const db = c.env.DB;
      const startTime = Date.now();
      let dbStatus = "healthy";
      try {
        await db.prepare("SELECT 1").first();
      } catch {
        dbStatus = "unhealthy";
      }
      const responseTime = Date.now() - startTime;
      return c.json({
        status: dbStatus === "healthy" ? "healthy" : "degraded",
        timestamp: nowTs2(),
        checks: {
          database: { status: dbStatus, responseTime },
          api: { status: "healthy" }
        }
      });
    } catch (error) {
      console.error("System health error:", error);
      return c.json({ error: "Failed to check system health" }, 500);
    }
  });
  app2.get("/api/admin/system/stats", requireAdmin2, async (c) => {
    try {
      const db = c.env.DB;
      const [tableCounts, dbSize] = await Promise.all([
        Promise.all([
          db.prepare("SELECT COUNT(*) as count FROM users").first(),
          db.prepare("SELECT COUNT(*) as count FROM exam_questions").first(),
          db.prepare("SELECT COUNT(*) as count FROM contact_submissions").first(),
          db.prepare("SELECT COUNT(*) as count FROM credit_transactions").first(),
          db.prepare("SELECT COUNT(*) as count FROM user_midterms").first()
        ]),
        db.prepare("SELECT SUM(pgsize) as size FROM dbstat").first().catch(() => ({ size: 0 }))
      ]);
      return c.json({
        environment: c.env.ENVIRONMENT ?? "development",
        tables: {
          users: tableCounts[0]?.count ?? 0,
          questions: tableCounts[1]?.count ?? 0,
          contactSubmissions: tableCounts[2]?.count ?? 0,
          creditTransactions: tableCounts[3]?.count ?? 0,
          userMidterms: tableCounts[4]?.count ?? 0
        },
        databaseSize: dbSize?.size ?? 0
      });
    } catch (error) {
      console.error("System stats error:", error);
      return c.json({ error: "Failed to fetch system stats" }, 500);
    }
  });
}
__name(registerAdminManagementRoutes, "registerAdminManagementRoutes");

// worker/src/routes/adminSeedAnalyticsRoutes.ts
function registerAdminSeedAnalyticsRoutes(app2, deps) {
  const {
    requireAdmin: requireAdmin2,
    initializeDatabase: initializeDatabase2,
    hashPassword: hashPassword2,
    nowTs: nowTs2,
    seedPatternWorkbenchCatalog: seedPatternWorkbenchCatalog2
  } = deps;
  app2.post("/init", requireAdmin2, async (c) => {
    try {
      await initializeDatabase2(c.env.DB);
      return c.json({ success: true, message: "Database initialized successfully" });
    } catch (error) {
      console.error("Database initialization error:", error);
      return c.json({ success: false, error: String(error) }, 500);
    }
  });
  app2.post("/api/admin/seed-mth240", requireAdmin2, async (c) => {
    try {
      const db = c.env.DB;
      await db.prepare(`
      INSERT OR IGNORE INTO exams (id, course_id, course_code, year, semester, exam_type, total_points, exam_date, difficulty_label) VALUES
      ('2015_winter', 'calc2', 'MTH240', 2015, 'Winter', 'Midterm', 50, 1422576000, 'medium'),
      ('2019_winter', 'calc2', 'MTH240', 2019, 'Winter', 'Midterm', 50, 1553817600, 'hard'),
      ('2024_spring_midterm', 'calc2', 'MTH240', 2024, 'Spring', 'Midterm', 40, 1716768000, 'medium'),
      ('2025_winter_midterm', 'calc2', 'MTH240', 2025, 'Winter', 'Midterm', 60, 1739491200, 'medium'),
      ('2025_summer_midterm', 'calc2', 'MTH240', 2025, 'Summer', 'Midterm', 40, 1751088000, 'medium')
    `).run();
      await db.prepare(`
      INSERT OR IGNORE INTO topics (id, course_id, name, slug, category, difficulty, section, total_appearances)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).bind("integration_by_parts", "calc2", "Integration by Parts", "integration-by-parts", "integration", 3, "3.1", 8).run();
      await db.prepare(`
      INSERT OR IGNORE INTO topics (id, course_id, name, slug, category, difficulty, section, total_appearances)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).bind("trig_integrals", "calc2", "Trigonometric Integrals", "trigonometric-integrals", "integration", 3, "3.2", 6).run();
      await db.prepare(`
      INSERT OR IGNORE INTO topics (id, course_id, name, slug, category, difficulty, section, total_appearances)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).bind("trig_substitution", "calc2", "Trigonometric Substitution", "trigonometric-substitution", "integration", 4, "3.3", 5).run();
      await db.prepare(`
      INSERT OR IGNORE INTO topics (id, course_id, name, slug, category, difficulty, section, total_appearances)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).bind("partial_fractions", "calc2", "Partial Fractions", "partial-fractions", "integration", 3, "3.4", 4).run();
      await db.prepare(`
      INSERT OR IGNORE INTO topics (id, course_id, name, slug, category, difficulty, section, total_appearances)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).bind("improper_integrals", "calc2", "Improper Integrals", "improper-integrals", "integration", 4, "3.7", 5).run();
      await db.prepare(`
      INSERT OR IGNORE INTO topics (id, course_id, name, slug, category, difficulty, section, total_appearances)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).bind("separable_de", "calc2", "Separable Differential Equations", "separable-des", "differential_equations", 3, "4.2", 5).run();
      await db.prepare(`
      INSERT OR IGNORE INTO topics (id, course_id, name, slug, category, difficulty, section, total_appearances)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).bind("first_order_linear_de", "calc2", "First-Order Linear DEs", "first-order-linear-des", "differential_equations", 4, "4.5", 4).run();
      const questions = [
        {
          id: "q_2015w_1",
          exam_id: "2015_winter",
          q_num: "1",
          text: "Evaluate $\\int \\tan^{5}(x) \\sec^{6}(x) dx$",
          solution: "Step 1: Strategy (Odd Tangent).\nPull out $\\sec x \\tan x$ to serve as $du$.\n$\\int \\tan^4 x \\sec^5 x (\\sec x \\tan x) dx$.\nConvert $\\tan^4 x = (\\sec^2 x - 1)^2$.\n\nStep 2: Substitute.\nLet $u = \\sec x, du = \\sec x \\tan x dx$.\n$\\int (u^2-1)^2 u^5 du = \\int (u^4 - 2u^2 + 1)u^5 du = \\int (u^9 - 2u^7 + u^5) du$.\n\nStep 3: Integrate.\n$\\frac{1}{10}u^{10} - \\frac{1}{4}u^8 + \\frac{1}{6}u^6 + C$.\n        Back Substitute: $\\frac{1}{10}\\sec^{10}x - \\frac{1}{4}\\sec^8 x + \\frac{1}{6}\\sec^6 x + C$.",
          answer: "\\frac{\\sec^{10}x}{10} - \\frac{\\sec^8 x}{4} + \\frac{\\sec^6 x}{6} + C",
          topic: "trig_integrals",
          section: "3.2",
          tech: '["trig_identity","u_substitution","power_expansion"]',
          points: 7,
          diff: 3,
          tricky: 0,
          time: 7,
          canon: "\\int \\tan^{c1}(v1) \\sec^{c2}(v1) dv1",
          similar: "[]"
        },
        {
          id: "q_2015w_3",
          exam_id: "2015_winter",
          q_num: "3",
          text: "Evaluate $\\int \\frac{e^{-\\sqrt{x}} \\sin(\\sqrt{x})}{\\sqrt{x}} dx$",
          solution: "Step 1: Substitute.\nLet $w = \\sqrt{x}, dw = \\frac{1}{2\\sqrt{x}} dx \\implies \\frac{dx}{\\sqrt{x}} = 2dw$.\nIntegral becomes $2 \\int e^{-w} \\sin w dw$.\n\nStep 2: Integration by Parts (Cyclic).\nLet $I = \\int e^{-w} \\sin w dw$. $u=\\sin w, dv=e^{-w}dw$.\n$I = -e^{-w}\\sin w - \\int -e^{-w}\\cos w dw = -e^{-w}\\sin w + \\int e^{-w}\\cos w dw$.\nIBP again: $u=\\cos w, dv=e^{-w}dw$.\n$\\int e^{-w}\\cos w dw = -e^{-w}\\cos w - \\int -e^{-w}(-\\sin w) dw = -e^{-w}\\cos w - I$.\nSo $I = -e^{-w}\\sin w - e^{-w}\\cos w - I \\implies 2I = -e^{-w}(\\sin w + \\cos w)$.\n\nStep 3: Final Answer.\nThe original integral was $2I$, so the answer is $-e^{-w}(\\sin w + \\cos w) + C$.\n$-e^{-\\sqrt{x}}(\\sin\\sqrt{x} + \\cos\\sqrt{x}) + C$.",
          answer: "-e^{-\\sqrt{x}}(\\sin\\sqrt{x} + \\cos\\sqrt{x}) + C",
          topic: "integration_by_parts",
          section: "3.1",
          tech: '["u_substitution","integration_by_parts","cyclic_integration"]',
          points: 10,
          diff: 4,
          tricky: 0,
          time: 8,
          canon: "\\int \\frac{e^{-v1^{1/2}} \\sin(v1^{1/2})}{v1^{1/2}} dv1",
          similar: '["2025_winter_midterm"]'
        },
        {
          id: "q_2015w_4",
          exam_id: "2015_winter",
          q_num: "4",
          text: "Evaluate $\\int_{0}^{1/4} \\frac{x^{2}}{\\sqrt{1-4x^{2}}} dx$",
          solution: "Step 1: Trig Substitution.\n$\\sqrt{1-(2x)^2}$. Let $2x = \\sin\\theta \\implies x = \\frac{1}{2}\\sin\\theta, dx = \\frac{1}{2}\\cos\\theta d\\theta$.\nBounds: $x=0 \\to \\theta=0$. $x=1/4 \\to \\sin\\theta=1/2 \\to \\theta=\\pi/6$.\nDenominator: $\\sqrt{1-\\sin^2\\theta} = \\cos\\theta$.\n\nStep 2: Substitute.\n$\\int_0^{\\pi/6} \\frac{\\frac{1}{4}\\sin^2\\theta}{\\cos\\theta} \\cdot \\frac{1}{2}\\cos\\theta d\\theta = \\frac{1}{8} \\int_0^{\\pi/6} \\sin^2\\theta d\\theta$.\n\nStep 3: Integrate.\n$\\frac{1}{8} \\int \\frac{1-\\cos(2\\theta)}{2} d\\theta = \\frac{1}{16} [\\theta - \\frac{1}{2}\\sin(2\\theta)]_0^{\\pi/6}$.\n$= \\frac{1}{16} (\\frac{\\pi}{6} - \\frac{1}{2}\\sin(\\frac{\\pi}{3})) = \\frac{1}{16} (\\frac{\\pi}{6} - \\frac{\\sqrt{3}}{4})$.\n$= \\frac{\\pi}{96} - \\frac{\\sqrt{3}}{64}$.",
          answer: "\\frac{\\pi}{96} - \\frac{\\sqrt{3}}{64}",
          topic: "trig_substitution",
          section: "3.3",
          tech: '["trig_substitution","power_reduction","definite_integral_evaluation"]',
          points: 10,
          diff: 4,
          tricky: 0,
          time: 10,
          canon: "\\int_{c1}^{c2} \\frac{v1^{c3}}{\\sqrt{c4 - c5 v1^{c3}}} dv1",
          similar: '["2025_winter_midterm"]'
        },
        {
          id: "q_2015w_6",
          exam_id: "2015_winter",
          q_num: "6",
          text: "Determine whether convergent or divergent: $\\int_{0}^{1} z^{2}\\ln(z) dz$. Find value if convergent.",
          solution: "Step 1: Setup Limit.\nImproper at $z=0$. Limit $t \\to 0^+$ of $\\int_t^1 z^2 \\ln z dz$.\n\nStep 2: IBP.\n$u=\\ln z, dv=z^2 dz \\implies du=1/z, v=z^3/3$.\n$\\int z^2 \\ln z dz = \\frac{z^3}{3}\\ln z - \\int \\frac{z^2}{3} dz = \\frac{z^3}{3}\\ln z - \\frac{z^3}{9}$.\n\nStep 3: Evaluate.\nAt 1: $0 - 1/9 = -1/9$.\nAt t: $\\frac{t^3}{3}\\ln t - \\frac{t^3}{9}$.\nLimit $t \\to 0^+$: $\\lim \\frac{\\ln t}{3t^{-3}} = \\lim \\frac{1/t}{-9t^{-4}} = \\lim \\frac{t^3}{-9} = 0$. (L'Hopital)\nResult: $-1/9 - 0 = -1/9$. Convergent.",
          answer: "-\\frac{1}{9}",
          topic: "improper_integrals",
          section: "3.7",
          tech: '["improper_integral_limit","integration_by_parts","limit_evaluation"]',
          points: 10,
          diff: 4,
          tricky: 1,
          time: 10,
          canon: "\\int_{c1}^{c2} v1^{c3} \\ln(v1) dv1",
          similar: '["2025_winter_midterm"]'
        },
        {
          id: "q_2025w_1",
          exam_id: "2025_winter_midterm",
          q_num: "1",
          text: "Evaluate integrals involving $e^{\\sqrt{x}}\\cos(\\sqrt{x})$",
          solution: "Step 1: U-Substitution.\nLet $w = \\sqrt{x} \\implies dw = \\frac{1}{2\\sqrt{x}}dx \\implies \\frac{dx}{\\sqrt{x}} = 2dw$.\n$I = \\int e^w \\cos(w) \\cdot 2dw = 2 \\int e^w \\cos(w) dw$.\n\nStep 2: Integration by Parts (Cyclic).\nLet $J = \\int e^w \\cos w dw$. Use IBP: $u=e^w, dv=\\cos w dw$.\n$J = e^w \\sin w - \\int e^w \\sin w dw$.\nIBP again: $u=e^w, dv=\\sin w dw$.\n$J = e^w \\sin w - (e^w(-\\cos w) - \\int e^w(-\\cos w) dw)$.\n$J = e^w \\sin w + e^w \\cos w - J \\implies 2J = e^w(\\sin w + \\cos w)$.\nSo $2 \\int e^w \\cos w dw = e^w(\\sin w + \\cos w) + C$.\nBack substitute: $e^{\\sqrt{x}}(\\sin\\sqrt{x} + \\cos\\sqrt{x}) + C$.\n\nStep 3: Definite Integral.\nEvaluate at $\\pi^2$: $e^\\pi(\\sin\\pi + \\cos\\pi) = e^\\pi(0 - 1) = -e^\\pi$.\nEvaluate at $0$: $e^0(\\sin 0 + \\cos 0) = 1(0 + 1) = 1$.\nResult: $-e^\\pi - 1 = -(1+e^\\pi)$.\n\nStep 4: Geometric Interpretation.\nThe definite integral represents the net signed area between the curve $y = \\frac{e^{\\sqrt{x}}\\cos(\\sqrt{x})}{\\sqrt{x}}$ and the x-axis from $x=0$ to $x=\\pi^2$.",
          answer: "-(1+e^{\\pi})",
          topic: "integration_by_parts",
          section: "3.1",
          tech: '["u_substitution","integration_by_parts","cyclic_integration"]',
          points: 10,
          diff: 4,
          tricky: 0,
          time: 12,
          canon: "\\int \\frac{e^{v1^{1/2}}\\cos(v1^{1/2})}{v1^{1/2}} dv1",
          similar: '["2015_winter"]'
        }
      ];
      for (const q of questions) {
        const examInfoResult = await db.prepare("SELECT year, exam_type FROM exams WHERE id = ?").bind(q.exam_id).first();
        const examInfo = examInfoResult;
        await db.prepare(`
        INSERT OR IGNORE INTO exam_questions
        (id, exam_id, course_id, question_number, question_text, solution_steps, answer,
         topic_id, section, techniques, points, difficulty, is_tricky, estimated_time,
         canonical_form, similar_to_exams, source_type, source_exam_year, source_exam_type, source_points)
        VALUES (?, ?, 'calc2', ?, ?, ?, ?,
                ?, ?, ?, ?, ?, ?, ?, ?, ?, 'exam_archive', ?, ?, ?)
      `).bind(
          q.id,
          q.exam_id,
          q.q_num,
          q.text,
          q.solution,
          q.answer ?? q.solution,
          q.topic,
          q.section,
          q.tech,
          q.points,
          q.diff,
          q.tricky,
          q.time,
          q.canon,
          q.similar,
          examInfo?.year ?? 0,
          examInfo?.exam_type ?? "Unknown",
          q.points
        ).run();
      }
      return c.json({ success: true, message: "MTH240 data seeded", count: questions.length });
    } catch (error) {
      console.error("Seed error:", error);
      return c.json({ success: false, error: String(error) }, 500);
    }
  });
  app2.post("/api/admin/seed-pattern-workbench", requireAdmin2, async (c) => {
    try {
      const courseId = c.req.query("course_id") || "calc2";
      const count = await seedPatternWorkbenchCatalog2(c.env.DB, courseId);
      return c.json({
        success: true,
        message: "Pattern workbench catalog seeded",
        course_id: courseId,
        count
      });
    } catch (error) {
      console.error("Seed pattern workbench error:", error);
      return c.json({ success: false, error: String(error) }, 500);
    }
  });
  app2.post("/api/admin/create-test-users", requireAdmin2, async (c) => {
    try {
      const db = c.env.DB;
      const { saltHex, hashHex } = await hashPassword2("test123");
      const passwordHash = `${saltHex}:${hashHex}`;
      await db.prepare(`
      INSERT OR IGNORE INTO users
      (id, email, password_hash, credits, plan, monthly_credits, has_unlimited, credits_reset_at, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
    `).bind(
        "test-user-free",
        "test@example.com",
        passwordHash,
        5,
        "free",
        5,
        0,
        nowTs2() + 30 * 24 * 3600
      ).run();
      await db.prepare(`
      INSERT OR IGNORE INTO users
      (id, email, password_hash, credits, plan, monthly_credits, has_unlimited, unlimited_until, credits_reset_at, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
    `).bind(
        "test-user-unlimited",
        "unlimited@example.com",
        passwordHash,
        999,
        "unlimited",
        999,
        1,
        nowTs2() + 365 * 24 * 3600,
        nowTs2() + 30 * 24 * 3600
      ).run();
      return c.json({
        success: true,
        message: "Test users created",
        users: [
          { email: "test@example.com", password: "test123", plan: "free", credits: 5 },
          { email: "unlimited@example.com", password: "test123", plan: "unlimited", credits: 999 }
        ]
      });
    } catch (error) {
      console.error("Create test users error:", error);
      return c.json({ success: false, error: String(error) }, 500);
    }
  });
  app2.get("/api/admin/analytics/overview", requireAdmin2, async (c) => {
    try {
      const db = c.env.DB;
      const now = nowTs2();
      const startOfDay = now - now % 86400;
      const startOfWeek = now - 7 * 24 * 3600;
      const startOfMonth = now - 30 * 24 * 3600;
      const totalUsers = await db.prepare(
        "SELECT COUNT(*) as count FROM users"
      ).first();
      const newUsersToday = await db.prepare(`
      SELECT COUNT(*) as count FROM users
      WHERE CAST(strftime('%s', created_at) AS INTEGER) >= ?
    `).bind(startOfDay).first();
      const newUsersWeek = await db.prepare(`
      SELECT COUNT(*) as count FROM users
      WHERE CAST(strftime('%s', created_at) AS INTEGER) >= ?
    `).bind(startOfWeek).first();
      const newUsersMonth = await db.prepare(`
      SELECT COUNT(*) as count FROM users
      WHERE CAST(strftime('%s', created_at) AS INTEGER) >= ?
    `).bind(startOfMonth).first();
      const totalQuestions = await db.prepare(
        "SELECT COUNT(*) as count FROM exam_questions"
      ).first();
      const unansweredContacts = await db.prepare(`
      SELECT COUNT(*) as count FROM contact_submissions
      WHERE status = 'new'
    `).first();
      const revenueThisMonth = await db.prepare(`
      SELECT COALESCE(SUM(amount), 0) as total FROM credit_transactions
      WHERE amount > 0 AND CAST(strftime('%s', created_at) AS INTEGER) >= ?
    `).bind(startOfMonth).first();
      const activeMidterms = await db.prepare(`
      SELECT COUNT(*) as count FROM user_midterms
      WHERE status = 'in_progress'
    `).first();
      return c.json({
        users: {
          total: totalUsers?.count ?? 0,
          newToday: newUsersToday?.count ?? 0,
          newThisWeek: newUsersWeek?.count ?? 0,
          newThisMonth: newUsersMonth?.count ?? 0
        },
        content: {
          totalQuestions: totalQuestions?.count ?? 0
        },
        support: {
          unansweredContacts: unansweredContacts?.count ?? 0
        },
        revenue: {
          thisMonth: revenueThisMonth?.total ?? 0
        },
        activity: {
          activeMidterms: activeMidterms?.count ?? 0
        }
      });
    } catch (error) {
      console.error("Analytics overview error:", error);
      return c.json({ error: "Failed to fetch analytics overview" }, 500);
    }
  });
  app2.get("/api/admin/analytics/activity", requireAdmin2, async (c) => {
    try {
      const db = c.env.DB;
      const newUsers = await db.prepare(`
      SELECT id, name, email, created_at as timestamp, 'user_registration' as type
      FROM users
      ORDER BY created_at DESC
      LIMIT 10
    `).all();
      const contactSubmissions = await db.prepare(`
      SELECT id, name, email, subject, created_at as timestamp, 'contact_submission' as type
      FROM contact_submissions
      ORDER BY created_at DESC
      LIMIT 10
    `).all();
      const creditPurchases = await db.prepare(`
      SELECT
        ct.id,
        ct.user_id,
        u.email,
        ct.amount,
        ct.description,
        ct.created_at as timestamp,
        'credit_purchase' as type
      FROM credit_transactions ct
      JOIN users u ON ct.user_id = u.id
      WHERE ct.amount > 0
      ORDER BY ct.created_at DESC
      LIMIT 10
    `).all();
      const activities = [];
      for (const user of newUsers.results ?? []) {
        activities.push({
          id: user.id,
          timestamp: user.timestamp,
          type: "user_registration",
          description: `New user registered: ${user.name || user.email}`,
          userEmail: user.email
        });
      }
      for (const contact of contactSubmissions.results ?? []) {
        activities.push({
          id: contact.id,
          timestamp: contact.timestamp,
          type: "contact_submission",
          description: `Contact form: ${contact.subject || "No subject"} from ${contact.name}`,
          userEmail: contact.email
        });
      }
      for (const purchase of creditPurchases.results ?? []) {
        activities.push({
          id: purchase.id,
          timestamp: purchase.timestamp,
          type: "credit_purchase",
          description: `${purchase.amount} credits purchased${purchase.description ? ` (${purchase.description})` : ""}`,
          userEmail: purchase.email
        });
      }
      activities.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
      const recentActivity = activities.slice(0, 20);
      return c.json({
        activities: recentActivity
      });
    } catch (error) {
      console.error("Analytics activity error:", error);
      return c.json({ error: "Failed to fetch activity feed" }, 500);
    }
  });
  app2.get("/api/admin/analytics/revenue", requireAdmin2, async (c) => {
    try {
      const db = c.env.DB;
      const now = nowTs2();
      const sixMonthsAgo = now - 180 * 24 * 3600;
      const monthlyRevenue = await db.prepare(`
      SELECT
        strftime('%Y-%m', created_at) as month,
        SUM(amount) as total,
        COUNT(*) as transactions
      FROM credit_transactions
      WHERE amount > 0 AND CAST(strftime('%s', created_at) AS INTEGER) >= ?
      GROUP BY strftime('%Y-%m', created_at)
      ORDER BY month DESC
    `).bind(sixMonthsAgo).all();
      const planDistribution = await db.prepare(`
      SELECT
        plan,
        COUNT(*) as count
      FROM users
      GROUP BY plan
    `).all();
      const paidUsers = await db.prepare(`
      SELECT COUNT(DISTINCT user_id) as count
      FROM credit_transactions
      WHERE amount > 0
    `).first();
      const totalUsers = await db.prepare(
        "SELECT COUNT(*) as count FROM users"
      ).first();
      const creditsStats = await db.prepare(`
      SELECT
        COALESCE(SUM(CASE WHEN amount > 0 THEN amount ELSE 0 END), 0) as total_sold,
        COALESCE(SUM(CASE WHEN amount < 0 THEN ABS(amount) ELSE 0 END), 0) as total_used,
        COUNT(CASE WHEN amount > 0 THEN 1 END) as purchase_transactions,
        COUNT(CASE WHEN amount < 0 THEN 1 END) as usage_transactions
      FROM credit_transactions
    `).first();
      const months = [];
      for (const row of monthlyRevenue.results ?? []) {
        months.push({
          month: row.month,
          total: row.total,
          transactions: row.transactions
        });
      }
      const plans = {};
      for (const row of planDistribution.results ?? []) {
        plans[row.plan] = row.count;
      }
      return c.json({
        monthlyRevenue: months,
        planDistribution: plans,
        conversions: {
          totalUsers: totalUsers?.count ?? 0,
          paidUsers: paidUsers?.count ?? 0,
          conversionRate: totalUsers?.count ? ((paidUsers?.count ?? 0) / totalUsers.count * 100).toFixed(2) : "0.00"
        },
        credits: {
          totalSold: creditsStats?.total_sold ?? 0,
          totalUsed: creditsStats?.total_used ?? 0,
          purchaseTransactions: creditsStats?.purchase_transactions ?? 0,
          usageTransactions: creditsStats?.usage_transactions ?? 0
        }
      });
    } catch (error) {
      console.error("Analytics revenue error:", error);
      return c.json({ error: "Failed to fetch revenue data" }, 500);
    }
  });
}
__name(registerAdminSeedAnalyticsRoutes, "registerAdminSeedAnalyticsRoutes");

// worker/src/routes/authUserRoutes.ts
function registerAuthUserRoutes(app2, deps) {
  const {
    requireTrustedOrigin: requireTrustedOrigin2,
    requireAuth: requireAuth2,
    json: json2,
    validatePassword: validatePassword2,
    ensureSignupVerificationTable: ensureSignupVerificationTable2,
    hashPassword: hashPassword2,
    nowTs: nowTs2,
    sendEmailViaResend: sendEmailViaResend2,
    getResendFromAddress: getResendFromAddress2,
    verifyPassword: verifyPassword2,
    generateUniqueReferralCode: generateUniqueReferralCode2,
    isReferralCodeUniqueConstraintError: isReferralCodeUniqueConstraintError2,
    logCreditTransaction: logCreditTransaction2,
    ensureReferralsTable: ensureReferralsTable2,
    generateId: generateId2,
    getLoginRateLimitKey: getLoginRateLimitKey2,
    checkLoginRateLimit: checkLoginRateLimit2,
    recordLoginFailure: recordLoginFailure2,
    clearLoginRateLimit: clearLoginRateLimit2,
    ensurePasswordResetTokensTable: ensurePasswordResetTokensTable2,
    generateSecureToken: generateSecureToken2,
    sha256Hex: sha256Hex2,
    getRequestOrigin: getRequestOrigin2,
    getAuthToken: getAuthToken2,
    ensureMonthlyCredits: ensureMonthlyCredits2,
    isUnlimitedPlan: isUnlimitedPlan2,
    ensureFeatureUsageTable: ensureFeatureUsageTable3,
    FREE_FEATURE_WINDOW_SECONDS: FREE_FEATURE_WINDOW_SECONDS2,
    FREE_FEATURE_LIMIT: FREE_FEATURE_LIMIT2,
    getDistinctFeatureUsageCount: getDistinctFeatureUsageCount2,
    hasUsedFeatureInWindow: hasUsedFeatureInWindow2,
    ensurePasswordChangeCodesTable: ensurePasswordChangeCodesTable2,
    ensureTechniqueMasteryTable: ensureTechniqueMasteryTable2,
    deleteCookie: deleteCookie2
  } = deps;
  app2.post("/api/auth/register/request-code", requireTrustedOrigin2, async (c) => {
    const body = await json2(c);
    if (!body.email || !body.password)
      return c.json({ error: "Missing fields" }, 400);
    const email = body.email.trim().toLowerCase();
    if (!email)
      return c.json({ error: "Missing fields" }, 400);
    const passwordValidationError = validatePassword2(body.password);
    if (passwordValidationError)
      return c.json({ error: passwordValidationError }, 400);
    await ensureSignupVerificationTable2(c.env.DB);
    const existing = await c.env.DB.prepare("SELECT id FROM users WHERE email = ?").bind(email).first();
    if (existing)
      return c.json({ error: "Email already registered" }, 409);
    if (!c.env.RESEND_API_KEY) {
      return c.json({ error: "Email verification is temporarily unavailable. Please try again later." }, 503);
    }
    const { saltHex, hashHex } = await hashPassword2(body.password);
    const passwordHash = `${saltHex}:${hashHex}`;
    const verificationCode = Math.floor(1e5 + Math.random() * 9e5).toString();
    const now = nowTs2();
    const expiresAt = now + 10 * 60;
    await c.env.DB.prepare(`
    INSERT INTO signup_verification_codes (email, code, password_hash, name, expires_at, created_at, used)
    VALUES (?, ?, ?, ?, ?, ?, 0)
    ON CONFLICT(email) DO UPDATE SET
      code = excluded.code,
      password_hash = excluded.password_hash,
      name = excluded.name,
      expires_at = excluded.expires_at,
      created_at = excluded.created_at,
      used = 0
  `).bind(email, verificationCode, passwordHash, (body.name || "").trim() || null, expiresAt, now).run();
    try {
      await sendEmailViaResend2({
        apiKey: c.env.RESEND_API_KEY,
        from: getResendFromAddress2(c.env),
        to: email,
        subject: "Your Arkived signup verification code",
        html: `
        <p>Use this code to complete your Arkived signup:</p>
        <p><strong style="font-size:20px;letter-spacing:2px;">${verificationCode}</strong></p>
        <p>This code expires in 10 minutes.</p>
      `,
        text: `Your Arkived signup code is ${verificationCode}. It expires in 10 minutes.`
      });
    } catch (error) {
      console.error("Signup verification email failed:", error);
      return c.json({ error: "Failed to send verification code. Please try again." }, 500);
    }
    return c.json({
      success: true,
      message: "Verification code sent to your email."
    });
  });
  app2.post("/api/auth/register", requireTrustedOrigin2, async (c) => {
    const body = await json2(c);
    if (!body.email || !body.password || !body.code)
      return c.json({ error: "Missing fields" }, 400);
    const email = body.email.trim().toLowerCase();
    if (!email)
      return c.json({ error: "Missing fields" }, 400);
    const passwordValidationError = validatePassword2(body.password);
    if (passwordValidationError)
      return c.json({ error: passwordValidationError }, 400);
    await ensureSignupVerificationTable2(c.env.DB);
    const existing = await c.env.DB.prepare("SELECT id FROM users WHERE email = ?").bind(email).first();
    if (existing)
      return c.json({ error: "Email already registered" }, 409);
    const pending = await c.env.DB.prepare(`
    SELECT code, password_hash, name, expires_at, used
    FROM signup_verification_codes
    WHERE email = ?
    LIMIT 1
  `).bind(email).first();
    if (!pending)
      return c.json({ error: "No verification code found. Request a new code." }, 400);
    if (pending.used)
      return c.json({ error: "Verification code already used. Request a new code." }, 400);
    if (nowTs2() > Number(pending.expires_at || 0))
      return c.json({ error: "Verification code expired. Request a new code." }, 400);
    if (String(body.code).trim() !== String(pending.code))
      return c.json({ error: "Invalid verification code." }, 400);
    const passwordMatchesRequest = await verifyPassword2(body.password, pending.password_hash);
    if (!passwordMatchesRequest) {
      return c.json({ error: "Password does not match the verified signup request." }, 400);
    }
    const userId = crypto.randomUUID();
    const createdAt = nowTs2();
    const creditsResetAt = nowTs2() + 30 * 24 * 3600;
    let userReferralCode = null;
    const referralCode = body.referral_code?.trim().toUpperCase();
    let referrerId = null;
    if (referralCode) {
      const referrer = await c.env.DB.prepare("SELECT id FROM users WHERE referral_code = ?").bind(referralCode).first();
      if (referrer) {
        referrerId = referrer.id;
      }
    }
    const SIGNUP_CREDITS = 10;
    const REFERRAL_BONUS_CREDITS = 10;
    let userInserted = false;
    for (let attempt = 0; attempt < 6; attempt += 1) {
      const candidateReferralCode = await generateUniqueReferralCode2(c.env.DB);
      try {
        await c.env.DB.prepare(
          "INSERT INTO users (id, email, password_hash, credits, plan, monthly_credits, has_unlimited, unlimited_until, credits_reset_at, created_at, updated_at, referral_code) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)"
        ).bind(
          userId,
          email,
          pending.password_hash,
          SIGNUP_CREDITS,
          "free",
          SIGNUP_CREDITS,
          0,
          null,
          creditsResetAt,
          createdAt,
          createdAt,
          candidateReferralCode
        ).run();
        userReferralCode = candidateReferralCode;
        userInserted = true;
        break;
      } catch (error) {
        if (isReferralCodeUniqueConstraintError2(error))
          continue;
        throw error;
      }
    }
    if (!userInserted || !userReferralCode) {
      return c.json({ error: "Unable to allocate referral code. Please retry." }, 500);
    }
    await logCreditTransaction2(c.env.DB, userId, SIGNUP_CREDITS, "initial_signup", `Welcome bonus - ${SIGNUP_CREDITS} free credits`);
    if (referrerId) {
      try {
        await ensureReferralsTable2(c.env.DB);
        await c.env.DB.prepare(
          "INSERT INTO referrals (id, referrer_id, referred_user_id, credits_awarded, created_at) VALUES (?, ?, ?, ?, ?)"
        ).bind(generateId2(), referrerId, userId, REFERRAL_BONUS_CREDITS, createdAt).run();
        await c.env.DB.prepare("UPDATE users SET credits = credits + ? WHERE id = ?").bind(REFERRAL_BONUS_CREDITS, referrerId).run();
        await logCreditTransaction2(
          c.env.DB,
          referrerId,
          REFERRAL_BONUS_CREDITS,
          "referral_bonus",
          `Referral bonus for ${email}`
        );
        await c.env.DB.prepare("UPDATE users SET credits = credits + ? WHERE id = ?").bind(REFERRAL_BONUS_CREDITS, userId).run();
        await logCreditTransaction2(
          c.env.DB,
          userId,
          REFERRAL_BONUS_CREDITS,
          "referral_signup_bonus",
          `Referral signup bonus for using code ${referralCode}`
        );
      } catch (err) {
        console.error("Referral processing error:", err);
      }
    }
    await c.env.DB.prepare("UPDATE signup_verification_codes SET used = 1 WHERE email = ?").bind(email).run();
    if (c.env.RESEND_API_KEY) {
      try {
        await sendEmailViaResend2({
          apiKey: c.env.RESEND_API_KEY,
          from: getResendFromAddress2(c.env),
          to: email,
          subject: "Welcome to Arkived",
          html: `
          <p>Welcome to Arkived.</p>
          <p>Your account is ready with 10 monthly credits. Start from your dashboard.</p>
        `,
          text: "Welcome to Arkived. Your account is ready with 10 monthly credits."
        });
      } catch (error) {
        console.error("Welcome email failed:", error);
      }
    }
    const sessionId = crypto.randomUUID();
    await c.env.DB.prepare("INSERT INTO sessions (id, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)").bind(sessionId, userId, nowTs2() + 7 * 24 * 3600, nowTs2()).run();
    return c.json({
      success: true,
      token: sessionId,
      user: { id: userId, email, credits: 5, plan: "free", has_unlimited: 0, created_at: createdAt }
    });
  });
  app2.post("/api/auth/login", requireTrustedOrigin2, async (c) => {
    const body = await json2(c);
    if (!body.email || !body.password)
      return c.json({ error: "Missing fields" }, 400);
    const email = body.email.trim().toLowerCase();
    if (!email)
      return c.json({ error: "Missing fields" }, 400);
    const loginRateLimitKey = await getLoginRateLimitKey2(c, email);
    const rateLimitStatus = await checkLoginRateLimit2(c.env.DB, loginRateLimitKey);
    if (rateLimitStatus.limited) {
      return c.json({
        error: "Too many login attempts. Please try again shortly.",
        retry_after_seconds: rateLimitStatus.retryAfterSeconds
      }, 429);
    }
    const user = await c.env.DB.prepare("SELECT * FROM users WHERE email = ?").bind(email).first();
    if (!user) {
      const retryAfter = await recordLoginFailure2(c.env.DB, loginRateLimitKey);
      if (retryAfter > 0) {
        return c.json({
          error: "Too many login attempts. Please try again shortly.",
          retry_after_seconds: retryAfter
        }, 429);
      }
      return c.json({ error: "Invalid credentials" }, 401);
    }
    const valid = await verifyPassword2(body.password, user.password_hash);
    if (!valid) {
      const retryAfter = await recordLoginFailure2(c.env.DB, loginRateLimitKey);
      if (retryAfter > 0) {
        return c.json({
          error: "Too many login attempts. Please try again shortly.",
          retry_after_seconds: retryAfter
        }, 429);
      }
      return c.json({ error: "Invalid credentials" }, 401);
    }
    await clearLoginRateLimit2(c.env.DB, loginRateLimitKey);
    const sessionId = crypto.randomUUID();
    await c.env.DB.prepare("INSERT INTO sessions (id, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)").bind(sessionId, user.id, nowTs2() + 7 * 24 * 3600, nowTs2()).run();
    return c.json({
      success: true,
      token: sessionId,
      user: { id: user.id, email: user.email, credits: user.credits, plan: user.plan, has_unlimited: user.has_unlimited, created_at: user.created_at }
    });
  });
  app2.post("/api/auth/forgot-password", requireTrustedOrigin2, async (c) => {
    const body = await json2(c);
    const email = body.email?.trim().toLowerCase();
    if (!email)
      return c.json({ error: "Email is required" }, 400);
    await ensurePasswordResetTokensTable2(c.env.DB);
    const user = await c.env.DB.prepare("SELECT id, email, name FROM users WHERE email = ?").bind(email).first();
    if (user) {
      const rawToken = generateSecureToken2();
      const tokenHash = await sha256Hex2(rawToken);
      const expiresAt = nowTs2() + 60 * 60;
      const createdAt = nowTs2();
      await c.env.DB.prepare(`
      INSERT INTO password_reset_tokens (id, user_id, token_hash, expires_at, used, created_at)
      VALUES (?, ?, ?, ?, 0, ?)
    `).bind(crypto.randomUUID(), user.id, tokenHash, expiresAt, createdAt).run();
      const resetUrl = `${getRequestOrigin2(c)}/reset-password?token=${encodeURIComponent(rawToken)}`;
      if (c.env.RESEND_API_KEY) {
        const fromEmail = getResendFromAddress2(c.env);
        try {
          await sendEmailViaResend2({
            apiKey: c.env.RESEND_API_KEY,
            from: fromEmail,
            to: user.email,
            subject: "Reset your Arkived password",
            html: `
            <p>Hello${user.name ? ` ${user.name}` : ""},</p>
            <p>Use this secure link to reset your password. It expires in 60 minutes.</p>
            <p><a href="${resetUrl}">Reset your password</a></p>
            <p>If you did not request this, you can ignore this email.</p>
          `,
            text: `Reset your Arkived password: ${resetUrl}
This link expires in 60 minutes.`
          });
        } catch (error) {
          console.error("Password reset email failed:", error);
        }
      } else {
        console.warn("RESEND_API_KEY not configured; password reset email not sent.");
      }
      if ((c.env.ENVIRONMENT ?? "development") !== "production") {
        console.log(`[DEV] Password reset URL for ${user.email}: ${resetUrl}`);
      }
    }
    return c.json({
      success: true,
      message: "If an account exists for that email, we sent a password reset link."
    });
  });
  app2.post("/api/auth/reset-password/verify", requireTrustedOrigin2, async (c) => {
    const body = await json2(c);
    if (!body.token)
      return c.json({ error: "Missing token" }, 400);
    await ensurePasswordResetTokensTable2(c.env.DB);
    const tokenHash = await sha256Hex2(body.token);
    const tokenRecord = await c.env.DB.prepare(`
    SELECT id
    FROM password_reset_tokens
    WHERE token_hash = ? AND used = 0 AND expires_at > ?
    LIMIT 1
  `).bind(tokenHash, nowTs2()).first();
    if (!tokenRecord)
      return c.json({ error: "Invalid or expired token" }, 400);
    return c.json({ valid: true });
  });
  app2.post("/api/auth/reset-password", requireTrustedOrigin2, async (c) => {
    const body = await json2(c);
    if (!body.token || !body.password)
      return c.json({ error: "Missing token or password" }, 400);
    const passwordValidationError = validatePassword2(body.password);
    if (passwordValidationError)
      return c.json({ error: passwordValidationError }, 400);
    await ensurePasswordResetTokensTable2(c.env.DB);
    const tokenHash = await sha256Hex2(body.token);
    const tokenRecord = await c.env.DB.prepare(`
    SELECT id, user_id
    FROM password_reset_tokens
    WHERE token_hash = ? AND used = 0 AND expires_at > ?
    ORDER BY created_at DESC
    LIMIT 1
  `).bind(tokenHash, nowTs2()).first();
    if (!tokenRecord)
      return c.json({ error: "Invalid or expired token" }, 400);
    const { saltHex, hashHex } = await hashPassword2(body.password);
    const passwordHash = `${saltHex}:${hashHex}`;
    await c.env.DB.prepare("UPDATE users SET password_hash = ?, updated_at = ? WHERE id = ?").bind(passwordHash, nowTs2(), tokenRecord.user_id).run();
    await c.env.DB.prepare("UPDATE password_reset_tokens SET used = 1 WHERE id = ?").bind(tokenRecord.id).run();
    await c.env.DB.prepare("DELETE FROM sessions WHERE user_id = ?").bind(tokenRecord.user_id).run();
    return c.json({ success: true, message: "Password reset successful. Please sign in again." });
  });
  app2.post("/api/auth/logout", requireTrustedOrigin2, requireAuth2, async (c) => {
    const token = getAuthToken2(c);
    if (token) {
      await c.env.DB.prepare("DELETE FROM sessions WHERE id = ?").bind(token).run();
    }
    return c.json({ success: true });
  });
  app2.get("/api/auth/me", requireAuth2, async (c) => {
    const userId = c.get("userId");
    const user = await ensureMonthlyCredits2(c.env.DB, userId);
    if (!user)
      return c.json({ error: "Not found" }, 404);
    const effectivePlan = isUnlimitedPlan2(user) ? "unlimited" : user.plan;
    return c.json({
      user: {
        id: user.id,
        email: user.email,
        credits: user.credits,
        has_unlimited: user.has_unlimited,
        unlimited_until: user.unlimited_until,
        credits_reset_at: user.credits_reset_at,
        plan: effectivePlan,
        monthly_credits: user.monthly_credits,
        created_at: user.created_at,
        is_admin: user.is_admin === 1,
        has_stripe_customer: Boolean(user.stripe_customer_id),
        has_stripe_subscription: Boolean(user.stripe_subscription_id)
      }
    });
  });
  app2.get("/api/usage/limits", requireAuth2, async (c) => {
    const userId = c.get("userId");
    const db = c.env.DB;
    await ensureFeatureUsageTable3(db);
    const user = await ensureMonthlyCredits2(db, userId);
    if (!user)
      return c.json({ error: "Not found" }, 404);
    const effectivePlan = isUnlimitedPlan2(user) ? "unlimited" : user.plan;
    const sinceTs = nowTs2() - FREE_FEATURE_WINDOW_SECONDS2;
    const [techniquesUsed, patternsUsed] = await Promise.all([
      getDistinctFeatureUsageCount2(db, userId, "technique", sinceTs),
      getDistinctFeatureUsageCount2(db, userId, "pattern", sinceTs)
    ]);
    if (effectivePlan !== "free") {
      return c.json({
        plan: effectivePlan,
        window_days: 30,
        limits: {
          technique: null,
          pattern: null
        },
        usage: {
          technique: techniquesUsed,
          pattern: patternsUsed
        },
        remaining: {
          technique: null,
          pattern: null
        }
      });
    }
    return c.json({
      plan: effectivePlan,
      window_days: 30,
      limits: {
        technique: FREE_FEATURE_LIMIT2,
        pattern: FREE_FEATURE_LIMIT2
      },
      usage: {
        technique: techniquesUsed,
        pattern: patternsUsed
      },
      remaining: {
        technique: Math.max(0, FREE_FEATURE_LIMIT2 - techniquesUsed),
        pattern: Math.max(0, FREE_FEATURE_LIMIT2 - patternsUsed)
      }
    });
  });
  app2.post("/api/usage/track", requireTrustedOrigin2, requireAuth2, async (c) => {
    const userId = c.get("userId");
    const db = c.env.DB;
    await ensureFeatureUsageTable3(db);
    const body = await json2(c);
    const featureType = body.feature_type === "technique" || body.feature_type === "pattern" ? body.feature_type : null;
    const featureId = (body.feature_id || "").trim();
    if (!featureType || !featureId) {
      return c.json({ error: "feature_type and feature_id are required" }, 400);
    }
    if (!/^[a-zA-Z0-9_-]{2,120}$/.test(featureId)) {
      return c.json({ error: "Invalid feature_id format" }, 400);
    }
    const user = await ensureMonthlyCredits2(db, userId);
    if (!user)
      return c.json({ error: "Not found" }, 404);
    const effectivePlan = isUnlimitedPlan2(user) ? "unlimited" : user.plan;
    const now = nowTs2();
    const sinceTs = now - FREE_FEATURE_WINDOW_SECONDS2;
    const usedInWindow = await hasUsedFeatureInWindow2(db, userId, featureType, featureId, sinceTs);
    const distinctCount = await getDistinctFeatureUsageCount2(db, userId, featureType, sinceTs);
    if (effectivePlan === "free" && !usedInWindow && distinctCount >= FREE_FEATURE_LIMIT2) {
      c.header("x-entitlement-feature", `${featureType}_usage_limit`);
      c.header("x-entitlement-current-plan", "free");
      c.header("x-entitlement-required-plan", "starter");
      c.header("x-entitlement-allowed", "0");
      return c.json({
        error: `Free plan limit reached for ${featureType}s in the last 30 days.`,
        code: "FEATURE_LOCKED",
        feature: `${featureType}_usage_limit`,
        current_plan: "free",
        required_plan: "starter",
        message: `You have reached the free limit for ${featureType}s this month. Upgrade to continue.`,
        upgrade_path: "/upgrade?reason=usage-limit"
      }, 403);
    }
    await db.prepare(`
    INSERT INTO feature_usage (id, user_id, feature_type, feature_id, created_at)
    VALUES (?, ?, ?, ?, ?)
  `).bind(generateId2(), userId, featureType, featureId, now).run();
    const updatedDistinctCount = await getDistinctFeatureUsageCount2(db, userId, featureType, sinceTs);
    return c.json({
      tracked: true,
      feature_type: featureType,
      feature_id: featureId,
      plan: effectivePlan,
      usage_in_window: updatedDistinctCount,
      limit: effectivePlan === "free" ? FREE_FEATURE_LIMIT2 : null,
      remaining: effectivePlan === "free" ? Math.max(0, FREE_FEATURE_LIMIT2 - updatedDistinctCount) : null,
      window_days: 30
    });
  });
  app2.get("/api/credits/balance", requireAuth2, async (c) => {
    const userId = c.get("userId");
    const user = await ensureMonthlyCredits2(c.env.DB, userId);
    if (!user)
      return c.json({ error: "Not found" }, 404);
    const unlimited = isUnlimitedPlan2(user);
    return c.json({
      credits: user.credits,
      has_unlimited: unlimited ? 1 : 0,
      unlimited_until: user.unlimited_until,
      credits_reset_at: user.credits_reset_at,
      plan: user.plan,
      monthly_credits: user.monthly_credits
    });
  });
  app2.get("/api/credits/transactions", requireAuth2, async (c) => {
    const userId = c.get("userId");
    const db = c.env.DB;
    const url = new URL(c.req.url);
    const limitParam = url.searchParams.get("limit");
    const offsetParam = url.searchParams.get("offset");
    const limit = Math.min(parseInt(limitParam || "20", 10), 50);
    const offset = parseInt(offsetParam || "0", 10);
    const transactions = await db.prepare("SELECT id, amount, type, description, created_at FROM credit_transactions WHERE user_id = ? ORDER BY created_at DESC LIMIT ? OFFSET ?").bind(userId, limit, offset).all();
    return c.json({ transactions: transactions.results ?? [] });
  });
  app2.get("/api/user/stats", requireAuth2, async (c) => {
    const userId = c.get("userId");
    const db = c.env.DB;
    const questionsResult = await db.prepare("SELECT COUNT(*) as count FROM credit_transactions WHERE user_id = ? AND type = 'question_view'").bind(userId).first();
    const analysesResult = await db.prepare("SELECT COUNT(*) as count FROM credit_transactions WHERE user_id = ? AND type IN ('analysis_view', 'analysis_detailed')").bind(userId).first();
    const midtermsResult = await db.prepare("SELECT COUNT(*) as count FROM credit_transactions WHERE user_id = ? AND type = 'midterm'").bind(userId).first();
    const creditsResult = await db.prepare("SELECT SUM(ABS(amount)) as total FROM credit_transactions WHERE user_id = ? AND amount < 0").bind(userId).first();
    return c.json({
      questions_viewed: questionsResult?.count ?? 0,
      analyses_run: analysesResult?.count ?? 0,
      midterms_generated: midtermsResult?.count ?? 0,
      total_credits_used: creditsResult?.total ?? 0,
      // Keep both fields during transition while frontend moves to study-time naming.
      total_study_minutes: creditsResult?.total ?? 0
    });
  });
  app2.get("/api/user/referral-code", requireAuth2, async (c) => {
    const userId = c.get("userId");
    const db = c.env.DB;
    await ensureReferralsTable2(db);
    let user = await db.prepare("SELECT referral_code FROM users WHERE id = ?").bind(userId).first();
    if (!user)
      return c.json({ error: "User not found" }, 404);
    if (!user.referral_code) {
      let assignedReferralCode = null;
      for (let attempt = 0; attempt < 6; attempt += 1) {
        const candidateReferralCode = await generateUniqueReferralCode2(db);
        try {
          await db.prepare("UPDATE users SET referral_code = ? WHERE id = ?").bind(candidateReferralCode, userId).run();
          assignedReferralCode = candidateReferralCode;
          break;
        } catch (error) {
          if (isReferralCodeUniqueConstraintError2(error))
            continue;
          throw error;
        }
      }
      if (!assignedReferralCode) {
        return c.json({ error: "Failed to allocate referral code. Please retry." }, 500);
      }
      user = { referral_code: assignedReferralCode };
    }
    const referrals = await db.prepare(`
    SELECT COUNT(*) as count, SUM(credits_awarded) as totalCredits
    FROM referrals WHERE referrer_id = ?
  `).bind(userId).first();
    const origin = getRequestOrigin2(c);
    return c.json({
      referral_code: user.referral_code,
      referral_link: `${origin}/signup?ref=${encodeURIComponent(user.referral_code ?? "")}`,
      referrals_count: referrals?.count ?? 0,
      total_credits_earned: referrals?.totalCredits ?? 0
    });
  });
  app2.post("/api/user/delete-account", requireAuth2, async (c) => {
    const userId = c.get("userId");
    const db = c.env.DB;
    try {
      const user = await db.prepare("SELECT email, stripe_subscription_id, stripe_customer_id FROM users WHERE id = ?").bind(userId).first();
      if (!user) {
        return c.json({ error: "User not found" }, 404);
      }
      await db.prepare("DELETE FROM users WHERE id = ?").bind(userId).run();
      deleteCookie2(c, "session");
      return c.json({
        success: true,
        message: "Account deleted successfully"
      });
    } catch (error) {
      console.error("Delete account error:", error);
      return c.json({ error: "Failed to delete account", message: error.message }, 500);
    }
  });
  app2.post("/api/user/request-password-change", requireTrustedOrigin2, requireAuth2, async (c) => {
    const userId = c.get("userId");
    const db = c.env.DB;
    try {
      await ensurePasswordChangeCodesTable2(db);
      const user = await db.prepare("SELECT email, name FROM users WHERE id = ?").bind(userId).first();
      if (!user) {
        return c.json({ error: "User not found" }, 404);
      }
      const verificationCode = Math.floor(1e5 + Math.random() * 9e5).toString();
      const expiresAt = Date.now() + 10 * 60 * 1e3;
      await db.prepare(`
      INSERT INTO password_change_codes (user_id, code, expires_at, created_at)
      VALUES (?, ?, ?, ?)
      ON CONFLICT(user_id) DO UPDATE SET
        code = excluded.code,
        expires_at = excluded.expires_at,
        created_at = excluded.created_at,
        used = 0
    `).bind(userId, verificationCode, expiresAt, Date.now()).run();
      if (!c.env.RESEND_API_KEY) {
        console.warn("RESEND_API_KEY not configured; verification email not sent.");
        return c.json({
          error: "Email service not configured",
          message: "Password change is temporarily unavailable. Please contact support."
        }, 503);
      }
      await sendEmailViaResend2({
        apiKey: c.env.RESEND_API_KEY,
        from: getResendFromAddress2(c.env),
        to: user.email,
        subject: "Your Arkived verification code",
        html: `
        <p>Hello${user.name ? ` ${user.name}` : ""},</p>
        <p>Your password change verification code is:</p>
        <p><strong style="font-size:20px;letter-spacing:2px;">${verificationCode}</strong></p>
        <p>This code expires in 10 minutes.</p>
      `,
        text: `Your Arkived verification code is ${verificationCode}. It expires in 10 minutes.`
      });
      return c.json({
        success: true,
        message: "Verification code sent to your email"
      });
    } catch (error) {
      console.error("Request password change error:", error);
      return c.json({ error: "Failed to send verification code" }, 500);
    }
  });
  app2.post("/api/user/change-password", requireTrustedOrigin2, requireAuth2, async (c) => {
    const userId = c.get("userId");
    const db = c.env.DB;
    try {
      await ensurePasswordChangeCodesTable2(db);
      const body = await c.req.json();
      if (!body.code || !body.newPassword) {
        return c.json({ error: "Missing verification code or new password" }, 400);
      }
      const passwordValidationError = validatePassword2(body.newPassword);
      if (passwordValidationError)
        return c.json({ error: passwordValidationError }, 400);
      const codeRecord = await db.prepare(`
      SELECT code, expires_at, used FROM password_change_codes
      WHERE user_id = ? ORDER BY created_at DESC LIMIT 1
    `).bind(userId).first();
      if (!codeRecord) {
        return c.json({ error: "No verification code found. Please request a new one." }, 400);
      }
      if (codeRecord.used) {
        return c.json({ error: "Code already used. Please request a new one." }, 400);
      }
      if (Date.now() > codeRecord.expires_at) {
        return c.json({ error: "Code expired. Please request a new one." }, 400);
      }
      if (codeRecord.code !== body.code) {
        return c.json({ error: "Invalid verification code" }, 400);
      }
      const { saltHex, hashHex } = await hashPassword2(body.newPassword);
      const passwordHash = `${saltHex}:${hashHex}`;
      await db.prepare("UPDATE users SET password_hash = ? WHERE id = ?").bind(passwordHash, userId).run();
      await db.prepare("UPDATE password_change_codes SET used = 1 WHERE user_id = ? AND code = ?").bind(userId, body.code).run();
      return c.json({
        success: true,
        message: "Password changed successfully"
      });
    } catch (error) {
      console.error("Change password error:", error);
      return c.json({ error: "Failed to change password" }, 500);
    }
  });
  app2.post("/api/user/technique-mastered", requireAuth2, async (c) => {
    const userId = c.get("userId");
    const db = c.env.DB;
    try {
      const body = await c.req.json();
      const {
        techniqueId,
        techniqueName,
        masteryStatus,
        stats
      } = body;
      await ensureTechniqueMasteryTable2(db);
      await db.prepare(`
      INSERT INTO user_technique_mastery (
        user_id, technique_id, technique_name, mastery_status,
        recognition_score, algorithm_score, practice_accuracy,
        overall_score, time_spent_minutes, completed_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))
      ON CONFLICT(user_id, technique_id) DO UPDATE SET
        mastery_status = excluded.mastery_status,
        recognition_score = excluded.recognition_score,
        algorithm_score = excluded.algorithm_score,
        practice_accuracy = excluded.practice_accuracy,
        overall_score = excluded.overall_score,
        time_spent_minutes = time_spent_minutes + excluded.time_spent_minutes,
        updated_at = datetime('now')
    `).bind(
        userId,
        techniqueId,
        techniqueName,
        masteryStatus ? 1 : 0,
        stats.recognitionScore,
        stats.algorithmScore,
        stats.practiceAccuracy,
        stats.overallScore,
        stats.timeSpentMinutes || 0
      ).run();
      return c.json({
        success: true,
        message: masteryStatus ? "Technique mastered!" : "Progress saved"
      });
    } catch (error) {
      console.error("Failed to save technique mastery:", error);
      return c.json({ error: "Failed to save mastery status" }, 500);
    }
  });
  app2.get("/api/user/technique-mastery", requireAuth2, async (c) => {
    const userId = c.get("userId");
    const db = c.env.DB;
    try {
      await ensureTechniqueMasteryTable2(db);
      const masteryRecords = await db.prepare(`
      SELECT
        technique_id,
        technique_name,
        mastery_status,
        recognition_score,
        algorithm_score,
        practice_accuracy,
        overall_score,
        time_spent_minutes,
        completed_at
      FROM user_technique_mastery
      WHERE user_id = ?
      ORDER BY completed_at DESC
    `).bind(userId).all();
      return c.json({
        techniques: masteryRecords.results || []
      });
    } catch (error) {
      console.error("Failed to get technique mastery:", error);
      return c.json({ error: "Failed to get mastery status" }, 500);
    }
  });
}
__name(registerAuthUserRoutes, "registerAuthUserRoutes");

// worker/src/routes/courseAnalysisRoutes.ts
function registerCourseAnalysisRoutes(app2, deps) {
  const {
    requireAuth: requireAuth2,
    json: json2,
    nowTs: nowTs2,
    ensureMonthlyCredits: ensureMonthlyCredits2,
    assertEntitled: assertEntitled2,
    isUnlimitedPlan: isUnlimitedPlan2,
    chargeCredits: chargeCredits2,
    insufficientCreditsResponse: insufficientCreditsResponse2,
    refundCredits: refundCredits2,
    assertFeatureAccess: assertFeatureAccess2,
    detectPatterns: detectPatterns2,
    generateQuestionTypes: generateQuestionTypes2,
    getTopicStaticContent: getTopicStaticContent2,
    getCrossTopicLinks: getCrossTopicLinks2,
    IBP_CONTENT
  } = deps;
  function normalizeCourseId(raw2) {
    const value = (raw2 || "calc2").toLowerCase();
    const aliases = {
      mth240: "calc2",
      "calculus-2": "calc2",
      calculus2: "calc2"
    };
    return aliases[value] || value;
  }
  __name(normalizeCourseId, "normalizeCourseId");
  app2.get("/api/courses", async (c) => {
    const courses = await c.env.DB.prepare("SELECT * FROM courses WHERE is_active = 1").all();
    return c.json({ courses: courses.results ?? [] });
  });
  const isFirstWeekUser = /* @__PURE__ */ __name((createdAt) => {
    if (!createdAt)
      return false;
    const createdTs = typeof createdAt === "string" ? new Date(createdAt).getTime() / 1e3 : createdAt;
    const now = nowTs2();
    const weekInSeconds = 7 * 24 * 3600;
    return now - createdTs < weekInSeconds;
  }, "isFirstWeekUser");
  app2.get("/api/courses/:id/analysis", requireAuth2, async (c) => {
    const userId = c.get("userId");
    const courseId = normalizeCourseId(c.req.param("id"));
    const db = c.env.DB;
    const user = await ensureMonthlyCredits2(db, userId);
    if (!user)
      return c.json({ error: "Not found" }, 404);
    const userCreatedAt = user.created_at;
    const isFirstWeek = isFirstWeekUser(userCreatedAt);
    if (!isFirstWeek) {
      const entitlementGate = assertEntitled2(c, user, {
        creditsNeeded: 2,
        action: "analysis"
      });
      if (entitlementGate)
        return entitlementGate;
    }
    const shouldCharge = !isUnlimitedPlan2(user) && !isFirstWeek;
    let chargeResult = null;
    if (shouldCharge) {
      chargeResult = await chargeCredits2(db, userId, 2, "analysis_view", "Exam analysis");
      if (!chargeResult || !chargeResult.ok) {
        if (chargeResult?.reason === "insufficient") {
          return insufficientCreditsResponse2(c, user, 2, "analysis");
        }
        return c.json({ error: "Unable to charge credits right now" }, 500);
      }
    }
    try {
      const topicDistributionResult = await db.prepare(`
      SELECT t.id as topic_id, t.name,
        COUNT(q.id) as count,
        AVG(q.points) as avg_points,
        AVG(q.difficulty) as avg_difficulty
      FROM topics t
      LEFT JOIN exam_questions q ON t.id = q.topic_id
      WHERE t.course_id = ?
      GROUP BY t.id
      HAVING COUNT(q.id) > 0
      ORDER BY COUNT(q.id) DESC
    `).bind(courseId).all();
      const topicDistribution = topicDistributionResult.results ?? [];
      const totalQuestions = topicDistribution.reduce((sum, t) => sum + t.count, 0);
      const topicDistributionWithPct = topicDistribution.map((t) => ({
        topic_id: t.topic_id,
        name: t.name,
        count: t.count,
        percentage: totalQuestions > 0 ? Math.round(t.count / totalQuestions * 100) : 0,
        avg_points: Math.round(t.avg_points ?? 10),
        avg_difficulty: Math.round(t.avg_difficulty ?? 3)
      }));
      const difficultyResult = await db.prepare(`
      SELECT
        SUM(CASE WHEN difficulty <= 2 THEN 1 ELSE 0 END) as easy,
        SUM(CASE WHEN difficulty = 3 THEN 1 ELSE 0 END) as medium,
        SUM(CASE WHEN difficulty >= 4 THEN 1 ELSE 0 END) as hard,
        COUNT(*) as total
      FROM exam_questions
      WHERE course_id = ?
    `).bind(courseId).first();
      const total = difficultyResult?.total || 1;
      const difficultyDistribution = {
        easy: Math.round((difficultyResult?.easy || 0) / total * 100),
        medium: Math.round((difficultyResult?.medium || 0) / total * 100),
        hard: Math.round((difficultyResult?.hard || 0) / total * 100)
      };
      const highValueTopics = topicDistributionWithPct.filter((t) => t.avg_points >= 12 && t.count >= 3).slice(0, 3).map((t) => ({
        topic_id: t.topic_id,
        name: t.name,
        avg_points: t.avg_points,
        frequency: t.count >= 5 ? "Very Often" : t.count >= 3 ? "Often" : "Sometimes"
      }));
      const recommendedStudyOrder = topicDistributionWithPct.sort((a, b) => b.avg_difficulty * b.count - a.avg_difficulty * a.count).map((t) => t.topic_id);
      const hardestTopic = topicDistributionWithPct.sort((a, b) => b.avg_difficulty - a.avg_difficulty)[0];
      const mostFrequentTopic = topicDistributionWithPct.sort((a, b) => b.count - a.count)[0];
      const studyStrategy = `Focus on ${mostFrequentTopic?.name || "key topics"} (${mostFrequentTopic?.count || 0} questions) and master ${hardestTopic?.name || "challenging concepts"} (difficulty ${hardestTopic?.avg_difficulty || 3}/5).`;
      return c.json({
        credits_deducted: shouldCharge ? 2 : 0,
        credits_remaining: shouldCharge && chargeResult && chargeResult.ok ? chargeResult.creditsRemaining : null,
        first_week_promo: isFirstWeek,
        analysis: {
          topic_distribution: topicDistributionWithPct.slice(0, 6),
          difficulty_distribution: difficultyDistribution,
          high_value_topics: highValueTopics.length > 0 ? highValueTopics : topicDistributionWithPct.slice(0, 2).map((t) => ({
            topic_id: t.topic_id,
            name: t.name,
            avg_points: t.avg_points,
            frequency: "Often"
          })),
          recommended_study_order: recommendedStudyOrder.slice(0, 5),
          study_strategy: studyStrategy
        }
      });
    } catch (error) {
      console.error("Analysis error:", error);
      if (shouldCharge && chargeResult && chargeResult.ok) {
        try {
          await refundCredits2(db, userId, 2, "Analysis generation failed", chargeResult.transactionId);
        } catch (refundError) {
          console.error("Analysis refund failed:", refundError);
        }
      }
      return c.json({ error: "Failed to generate analysis", details: String(error) }, 500);
    }
  });
  const SECTION_TO_CHAPTER = {
    "3.1": { chapterId: "integration", chapterNum: "3", chapterName: "Integration", sectionName: "Integration by Parts" },
    "3.2": { chapterId: "integration", chapterNum: "3", chapterName: "Integration", sectionName: "Trigonometric Integrals" },
    "3.3": { chapterId: "integration", chapterNum: "3", chapterName: "Integration", sectionName: "Trigonometric Substitution" },
    "3.4": { chapterId: "integration", chapterNum: "3", chapterName: "Integration", sectionName: "Partial Fractions" },
    "3.7": { chapterId: "integration", chapterNum: "3", chapterName: "Integration", sectionName: "Improper Integrals" },
    "4.1": { chapterId: "differential_equations", chapterNum: "4", chapterName: "Differential Equations", sectionName: "Directly Integrable DEs" },
    "4.2": { chapterId: "differential_equations", chapterNum: "4", chapterName: "Differential Equations", sectionName: "Separable DEs" },
    "4.5": { chapterId: "differential_equations", chapterNum: "4", chapterName: "Differential Equations", sectionName: "First-Order Linear DEs" }
  };
  const buildDetailedAnalysisChapters = /* @__PURE__ */ __name(async (db, courseId) => {
    const examCountResult = await db.prepare("SELECT COUNT(*) as count FROM exams WHERE course_id = ?").bind(courseId).first();
    const totalExams = examCountResult?.count ?? 1;
    const questionsResult = await db.prepare(`
    SELECT q.id, q.section, q.techniques, q.difficulty, q.estimated_time, q.topic_id,
           e.year, e.semester, e.exam_type, q.question_text, q.points
    FROM exam_questions q
    LEFT JOIN exams e ON q.exam_id = e.id
    WHERE q.course_id = ?
  `).bind(courseId).all();
    const questions = questionsResult.results ?? [];
    const chaptersMap = /* @__PURE__ */ new Map();
    const sectionsMap = /* @__PURE__ */ new Map();
    const techniquesMap = /* @__PURE__ */ new Map();
    for (const q of questions) {
      const section = q.section;
      if (!section || !SECTION_TO_CHAPTER[section])
        continue;
      const sectionMeta = SECTION_TO_CHAPTER[section];
      const chapterId = sectionMeta.chapterId;
      if (!chaptersMap.has(chapterId)) {
        chaptersMap.set(chapterId, {
          id: chapterId,
          name: sectionMeta.chapterName,
          chapterNum: sectionMeta.chapterNum,
          totalQuestions: 0,
          frequencyScore: 0,
          sections: [],
          sectionIds: /* @__PURE__ */ new Set()
        });
      }
      const chapter = chaptersMap.get(chapterId);
      chapter.totalQuestions++;
      chapter.sectionIds.add(section);
      const sectionKey = `${chapterId}_${section}`;
      if (!sectionsMap.has(sectionKey)) {
        const newSection = {
          id: sectionMeta.sectionName.toLowerCase().replace(/\s+/g, "_").replace(/[^a-z_]/g, ""),
          name: sectionMeta.sectionName,
          sectionNum: section,
          totalQuestions: 0,
          avgDifficulty: 0,
          avgTime: 0,
          frequency: 0,
          techniques: [],
          techniqueIds: /* @__PURE__ */ new Set(),
          difficultySum: 0,
          timeSum: 0,
          examIds: /* @__PURE__ */ new Set()
        };
        sectionsMap.set(sectionKey, newSection);
        chapter.sections.push(newSection);
      }
      const sectionData = sectionsMap.get(sectionKey);
      sectionData.totalQuestions++;
      sectionData.difficultySum += q.difficulty ?? 3;
      sectionData.timeSum += q.estimated_time ?? 8;
      if (q.year)
        sectionData.examIds.add(`${q.year}_${q.semester}_${q.exam_type}`);
      let techniques = [];
      try {
        if (q.techniques) {
          techniques = JSON.parse(q.techniques);
        }
      } catch {
      }
      for (const techId of techniques) {
        const techKey = `${sectionKey}_${techId}`;
        if (!techniquesMap.has(techKey)) {
          const newTech = {
            id: techId,
            count: 0,
            sampleQuestions: []
          };
          techniquesMap.set(techKey, newTech);
          sectionData.techniques.push(newTech);
          sectionData.techniqueIds.add(techId);
        }
        const techData = techniquesMap.get(techKey);
        techData.count++;
        if (techData.sampleQuestions.length < 3) {
          techData.sampleQuestions.push({
            id: q.id,
            question_text: q.question_text,
            difficulty: q.difficulty,
            points: q.points,
            year: q.year,
            semester: q.semester,
            exam_type: q.exam_type
          });
        }
      }
    }
    for (const chapter of chaptersMap.values()) {
      for (const section of chapter.sections) {
        section.avgDifficulty = section.totalQuestions > 0 ? Math.round(section.difficultySum / section.totalQuestions * 10) / 10 : 0;
        section.avgTime = section.totalQuestions > 0 ? Math.round(section.timeSum / section.totalQuestions) : 0;
        section.frequency = Math.min(1, section.examIds.size / totalExams);
        delete section.difficultySum;
        delete section.timeSum;
        delete section.examIds;
        delete section.techniqueIds;
      }
      const sectionFreqs = chapter.sections.map((s) => s.frequency);
      chapter.frequencyScore = sectionFreqs.length > 0 ? Math.round(sectionFreqs.reduce((a, b) => a + b, 0) / sectionFreqs.length * 100) / 100 : 0;
      delete chapter.sectionIds;
    }
    const chapters = Array.from(chaptersMap.values()).sort(
      (a, b) => parseInt(a.chapterNum) - parseInt(b.chapterNum)
    );
    for (const chapter of chapters) {
      chapter.sections.sort(
        (a, b) => parseFloat(a.sectionNum) - parseFloat(b.sectionNum)
      );
    }
    return chapters;
  }, "buildDetailedAnalysisChapters");
  app2.get("/api/courses/:id/analysis-detailed", requireAuth2, async (c) => {
    const userId = c.get("userId");
    const courseId = normalizeCourseId(c.req.param("id"));
    const db = c.env.DB;
    const user = await ensureMonthlyCredits2(db, userId);
    if (!user)
      return c.json({ error: "Not found" }, 404);
    const entitlementGate = assertEntitled2(c, user, {
      creditsNeeded: 2,
      action: "analysis_detailed"
    });
    if (entitlementGate)
      return entitlementGate;
    const shouldCharge = !isUnlimitedPlan2(user);
    let chargeResult = null;
    if (shouldCharge) {
      chargeResult = await chargeCredits2(db, userId, 2, "analysis_detailed", "Detailed topic analysis");
      if (!chargeResult || !chargeResult.ok) {
        if (chargeResult?.reason === "insufficient") {
          return insufficientCreditsResponse2(c, user, 2, "analysis_detailed");
        }
        return c.json({ error: "Unable to charge credits right now" }, 500);
      }
    }
    try {
      const chapters = await buildDetailedAnalysisChapters(db, courseId);
      return c.json({
        credits_deducted: shouldCharge ? 2 : 0,
        credits_remaining: shouldCharge && chargeResult && chargeResult.ok ? chargeResult.creditsRemaining : null,
        chapters
      });
    } catch (error) {
      console.error("Detailed analysis error:", error);
      if (shouldCharge && chargeResult && chargeResult.ok) {
        try {
          await refundCredits2(db, userId, 2, "Detailed analysis generation failed", chargeResult.transactionId);
        } catch (refundError) {
          console.error("Detailed analysis refund failed:", refundError);
        }
      }
      return c.json({ error: "Failed to generate analysis", details: String(error) }, 500);
    }
  });
  app2.get("/api/courses/:id/analysis-detailed/public", async (c) => {
    const courseId = normalizeCourseId(c.req.param("id"));
    try {
      const chapters = await buildDetailedAnalysisChapters(c.env.DB, courseId);
      return c.json({
        credits_deducted: 0,
        credits_remaining: null,
        chapters
      });
    } catch (error) {
      console.error("Public detailed analysis error:", error);
      return c.json({ error: "Failed to generate analysis", details: String(error) }, 500);
    }
  });
  app2.get("/api/courses/:id/topics/public", async (c) => {
    const courseId = normalizeCourseId(c.req.param("id"));
    const topics = await c.env.DB.prepare(`
    SELECT t.*, COUNT(q.id) as question_count
    FROM topics t
    LEFT JOIN exam_questions q ON t.id = q.topic_id
    WHERE t.course_id = ?
    GROUP BY t.id
    HAVING COUNT(q.id) > 0
    ORDER BY COUNT(q.id) DESC
  `).bind(courseId).all();
    return c.json({ topics: topics.results ?? [] });
  });
  const TECHNIQUE_QUERY_ALIASES = {
    partial_fractions_linear: ["partial_fractions", "partial_fraction_decomposition"],
    linear_factors: ["partial_fractions", "partial_fraction_decomposition"],
    irreducible_quadratics: ["partial_fractions", "partial_fraction_decomposition"],
    repeated_roots: ["partial_fractions", "partial_fraction_decomposition"],
    polynomial_long_division: ["partial_fractions", "polynomial_division"],
    initial_value_problem: ["separation_of_variables"],
    implicit_solution: ["separation_of_variables"],
    explicit_solution: ["separation_of_variables"],
    standard_form: ["integrating_factor"],
    variation_of_parameters: ["integrating_factor"]
  };
  const TECHNIQUE_SECTION_FALLBACK = {
    integration_by_parts: "3.1",
    cyclic_integration: "3.1",
    tabular_integration: "3.1",
    trig_identity: "3.2",
    power_reduction: "3.2",
    half_angle: "3.2",
    product_to_sum: "3.2",
    trigonometric_substitution: "3.3",
    inverse_trig: "3.3",
    partial_fractions_linear: "3.4",
    linear_factors: "3.4",
    irreducible_quadratics: "3.4",
    repeated_roots: "3.4",
    polynomial_long_division: "3.4",
    improper_integral_limit: "3.7",
    comparison_test: "3.7",
    limit_comparison: "3.7",
    p_integrals: "3.7",
    direct_integration: "4.1",
    initial_value_problem: "4.1",
    separation_of_variables: "4.2",
    implicit_solution: "4.2",
    explicit_solution: "4.2",
    integrating_factor: "4.5",
    standard_form: "4.5",
    variation_of_parameters: "4.5"
  };
  const resolveTechniqueTokens = /* @__PURE__ */ __name((techniqueId) => Array.from(/* @__PURE__ */ new Set([techniqueId, ...TECHNIQUE_QUERY_ALIASES[techniqueId] ?? []])), "resolveTechniqueTokens");
  app2.get("/api/courses/:id/techniques/:techniqueId/count", async (c) => {
    const courseId = normalizeCourseId(c.req.param("id"));
    const techniqueId = c.req.param("techniqueId");
    const tokens = resolveTechniqueTokens(techniqueId);
    const tokenPredicate = tokens.map(() => "techniques LIKE ?").join(" OR ");
    const tokenResult = await c.env.DB.prepare(
      `SELECT COUNT(*) as count FROM exam_questions WHERE course_id = ? AND (${tokenPredicate})`
    ).bind(courseId, ...tokens.map((token) => `%"${token}"%`)).first();
    const tokenCount = tokenResult?.count ?? 0;
    if (tokenCount > 0) {
      return c.json({ count: tokenCount });
    }
    const sectionFallback = TECHNIQUE_SECTION_FALLBACK[techniqueId];
    if (!sectionFallback) {
      return c.json({ count: 0 });
    }
    const sectionResult = await c.env.DB.prepare(
      "SELECT COUNT(*) as count FROM exam_questions WHERE course_id = ? AND section = ?"
    ).bind(courseId, sectionFallback).first();
    return c.json({ count: sectionResult?.count ?? 0 });
  });
  app2.get("/api/courses/:id/techniques/:techniqueId/practice", requireAuth2, async (c) => {
    const userId = c.get("userId");
    const courseId = normalizeCourseId(c.req.param("id"));
    const techniqueId = c.req.param("techniqueId");
    const limit = Math.min(8, Math.max(1, Number(c.req.query("limit") ?? 4)));
    const user = await ensureMonthlyCredits2(c.env.DB, userId);
    if (!user)
      return c.json({ error: "Not found" }, 404);
    const featureGate = assertFeatureAccess2(c, user, "question_practice");
    if (featureGate)
      return featureGate;
    const tokens = resolveTechniqueTokens(techniqueId);
    const tokenPredicate = tokens.map(() => "q.techniques LIKE ?").join(" OR ");
    let result = await c.env.DB.prepare(`
    SELECT
      q.id,
      q.question_text,
      q.solution_steps,
      q.answer,
      q.difficulty,
      q.points,
      q.source_exam_year,
      q.source_exam_type,
      q.topic_id,
      t.name as topic_name
    FROM exam_questions q
    LEFT JOIN topics t ON q.topic_id = t.id
    WHERE q.course_id = ? AND (${tokenPredicate})
    ORDER BY q.difficulty ASC, q.source_exam_year DESC, q.id ASC
    LIMIT ?
  `).bind(courseId, ...tokens.map((token) => `%"${token}"%`), limit).all();
    if ((result.results ?? []).length === 0) {
      const sectionFallback = TECHNIQUE_SECTION_FALLBACK[techniqueId];
      if (sectionFallback) {
        result = await c.env.DB.prepare(`
        SELECT
          q.id,
          q.question_text,
          q.solution_steps,
          q.answer,
          q.difficulty,
          q.points,
          q.source_exam_year,
          q.source_exam_type,
          q.topic_id,
          t.name as topic_name
        FROM exam_questions q
        LEFT JOIN topics t ON q.topic_id = t.id
        WHERE q.course_id = ? AND q.section = ?
        ORDER BY q.difficulty ASC, q.source_exam_year DESC, q.id ASC
        LIMIT ?
      `).bind(courseId, sectionFallback, limit).all();
      }
    }
    return c.json({ questions: result.results ?? [] });
  });
  app2.get("/api/courses/:id/techniques/:techniqueId/practice-preview", requireAuth2, async (c) => {
    const userId = c.get("userId");
    const courseId = normalizeCourseId(c.req.param("id"));
    const techniqueId = c.req.param("techniqueId");
    const limit = Math.min(8, Math.max(1, Number(c.req.query("limit") ?? 4)));
    const user = await ensureMonthlyCredits2(c.env.DB, userId);
    if (!user)
      return c.json({ error: "Not found" }, 404);
    const tokens = resolveTechniqueTokens(techniqueId);
    const tokenPredicate = tokens.map(() => "q.techniques LIKE ?").join(" OR ");
    let result = await c.env.DB.prepare(`
    SELECT
      q.id,
      q.question_text,
      q.difficulty,
      q.points,
      q.source_exam_year,
      q.source_exam_type
    FROM exam_questions q
    WHERE q.course_id = ? AND (${tokenPredicate})
    ORDER BY q.difficulty ASC, q.source_exam_year DESC, q.id ASC
    LIMIT ?
  `).bind(courseId, ...tokens.map((token) => `%"${token}"%`), limit).all();
    if ((result.results ?? []).length === 0) {
      const sectionFallback = TECHNIQUE_SECTION_FALLBACK[techniqueId];
      if (sectionFallback) {
        result = await c.env.DB.prepare(`
        SELECT
          q.id,
          q.question_text,
          q.difficulty,
          q.points,
          q.source_exam_year,
          q.source_exam_type
        FROM exam_questions q
        WHERE q.course_id = ? AND q.section = ?
        ORDER BY q.difficulty ASC, q.source_exam_year DESC, q.id ASC
        LIMIT ?
      `).bind(courseId, sectionFallback, limit).all();
      }
    }
    return c.json({ questions: result.results ?? [] });
  });
  app2.get("/api/courses/:id/topics", requireAuth2, async (c) => {
    const courseId = normalizeCourseId(c.req.param("id"));
    const topics = await c.env.DB.prepare("SELECT * FROM topics WHERE course_id = ?").bind(courseId).all();
    return c.json({ topics: topics.results ?? [] });
  });
  app2.get("/api/courses/:courseId/topics/:topicId", requireAuth2, async (c) => {
    const courseId = normalizeCourseId(c.req.param("courseId"));
    const topicId = c.req.param("topicId");
    const db = c.env.DB;
    const topic = await db.prepare("SELECT * FROM topics WHERE id = ? AND course_id = ?").bind(topicId, courseId).first();
    if (!topic)
      return c.json({ error: "Topic not found" }, 404);
    const questionsResult = await db.prepare(`
    SELECT q.*, e.year, e.semester, e.exam_type, e.id as exam_id
    FROM exam_questions q
    LEFT JOIN exams e ON q.exam_id = e.id
    WHERE q.topic_id = ?
    ORDER BY q.difficulty DESC, e.year DESC
  `).bind(topicId).all();
    const questions = questionsResult.results ?? [];
    const examCountResult = await db.prepare("SELECT COUNT(*) as count FROM exams WHERE course_id = ?").bind(courseId).first();
    const totalExams = examCountResult?.count ?? 1;
    const appearanceCount = questions.length;
    const appearanceRate = appearanceCount / totalExams;
    const lastSeenYear = questions.length > 0 ? Math.max(...questions.map((q) => q.year || 2020)) : 2020;
    const currentYear = (/* @__PURE__ */ new Date()).getFullYear();
    const recencyScore = lastSeenYear >= currentYear - 1 ? 1 : lastSeenYear >= currentYear - 3 ? 0.7 : 0.4;
    const difficultyDistribution = { "1": 0, "2": 0, "3": 0, "4": 0, "5": 0 };
    questions.forEach((q) => {
      const diff = Math.round(q.difficulty || 3);
      difficultyDistribution[diff.toString()] = (difficultyDistribution[diff.toString()] || 0) + 1;
    });
    const avgDifficulty = questions.length > 0 ? questions.reduce((sum, q) => sum + (q.difficulty || 3), 0) / questions.length : 3;
    const avgPoints = questions.length > 0 ? questions.reduce((sum, q) => sum + (q.points || 10), 0) / questions.length : 10;
    const avgTime = questions.length > 0 ? questions.reduce((sum, q) => sum + (q.estimated_time || 8), 0) / questions.length : 8;
    const techniqueCounts = {};
    questions.forEach((q) => {
      try {
        const techniques2 = JSON.parse(q.techniques || "[]");
        techniques2.forEach((tech) => {
          techniqueCounts[tech] = (techniqueCounts[tech] || 0) + 1;
        });
      } catch {
      }
    });
    const techniques = Object.entries(techniqueCounts).map(([id, count]) => ({ id, count })).sort((a, b) => b.count - a.count);
    const patterns = detectPatterns2(questions, totalExams);
    const questionTypes = generateQuestionTypes2(topicId, patterns);
    const examples = questions.slice(0, 3).map((q) => ({
      id: q.id,
      question_text: q.question_text,
      difficulty: q.difficulty,
      points: q.points,
      exam: {
        year: q.year,
        semester: q.semester,
        type: q.exam_type
      }
    }));
    const staticContent = getTopicStaticContent2(topicId);
    const crossTopicLinks = await getCrossTopicLinks2(db, topicId, questions);
    const practiceRecommendation = {
      target_questions: Math.min(appearanceCount, 6) || 6,
      focus: patterns.slice(0, 2).map((p) => p.name),
      estimated_time_total: Math.round((avgTime || 8) * Math.min(appearanceCount, 6))
    };
    return c.json({
      topic: {
        id: topicId,
        name: topic.name,
        section: topic.section || "",
        course_id: courseId,
        category: topic.category || "Topic",
        description: staticContent.description || topic.description || `${topic.name} techniques and applications.`
      },
      stats: {
        appearance_count: appearanceCount,
        appearance_rate: Math.round(appearanceRate * 100) / 100,
        last_seen_year: lastSeenYear,
        recency_score: recencyScore,
        avg_difficulty: Math.round(avgDifficulty * 10) / 10,
        difficulty_distribution: difficultyDistribution,
        avg_points: Math.round(avgPoints * 10) / 10,
        avg_time_minutes: Math.round(avgTime)
      },
      patterns,
      question_types: questionTypes,
      techniques,
      pitfalls: staticContent.pitfalls || ["Common errors in this topic"],
      examples,
      cross_topic_links: crossTopicLinks,
      study_strategy: staticContent.study_strategy || ["Practice regularly", "Review solutions", "Time yourself"],
      practice_recommendation: practiceRecommendation,
      confidence_checklist: staticContent.confidence_checklist || ["Can solve basic problems", "Can handle variations"]
    });
  });
  app2.get("/api/courses/:courseId/topics/:topicId/ibp-types", async (c) => {
    const courseId = normalizeCourseId(c.req.param("courseId"));
    const topicId = c.req.param("topicId");
    if (topicId !== "integration_by_parts") {
      return c.json({ error: "3-Type content only available for IBP" }, 400);
    }
    return c.json(IBP_CONTENT);
  });
  app2.post("/api/questions/bundle", requireAuth2, async (c) => {
    const body = await json2(c);
    const count = body.count ?? 3;
    const courseId = normalizeCourseId(body.course_id);
    if (!courseId)
      return c.json({ error: "Missing course_id" }, 400);
    const userId = c.get("userId");
    const user = await ensureMonthlyCredits2(c.env.DB, userId);
    if (!user)
      return c.json({ error: "Not found" }, 404);
    const entitlementGate = assertEntitled2(c, user, {
      feature: "question_bundle",
      creditsNeeded: 1,
      action: "question_bundle"
    });
    if (entitlementGate)
      return entitlementGate;
    const query = body.topic_id ? "SELECT q.*, t.name as topic_name FROM exam_questions q LEFT JOIN topics t ON q.topic_id = t.id WHERE q.course_id = ? AND q.topic_id = ? LIMIT ?" : "SELECT q.*, t.name as topic_name FROM exam_questions q LEFT JOIN topics t ON q.topic_id = t.id WHERE q.course_id = ? LIMIT ?";
    const stmt = body.topic_id ? c.env.DB.prepare(query).bind(courseId, body.topic_id, count) : c.env.DB.prepare(query).bind(courseId, count);
    const results = await stmt.all();
    let creditsRemaining = null;
    if (!isUnlimitedPlan2(user)) {
      const chargeResult = await chargeCredits2(c.env.DB, userId, 1, "question_view", "Topic bundle");
      if (!chargeResult.ok && chargeResult.reason === "insufficient") {
        return insufficientCreditsResponse2(c, user, 1, "question_bundle");
      }
      if (!chargeResult.ok) {
        return c.json({ error: "Unable to charge credits right now" }, 500);
      }
      creditsRemaining = chargeResult.creditsRemaining;
    }
    return c.json({ questions: results.results ?? [], credits_remaining: creditsRemaining });
  });
  app2.post("/api/questions/practice", requireAuth2, async (c) => {
    const body = await json2(c);
    const count = body.count ?? 3;
    const courseId = normalizeCourseId(body.course_id);
    if (!courseId)
      return c.json({ error: "Missing course_id" }, 400);
    const userId = c.get("userId");
    const user = await ensureMonthlyCredits2(c.env.DB, userId);
    if (!user)
      return c.json({ error: "Not found" }, 404);
    const entitlementGate = assertEntitled2(c, user, {
      feature: "question_practice",
      creditsNeeded: count,
      action: "question_practice"
    });
    if (entitlementGate)
      return entitlementGate;
    let results;
    if (body.technique) {
      const stmt = c.env.DB.prepare(`
      SELECT q.*, t.name as topic_name
      FROM exam_questions q
      LEFT JOIN topics t ON q.topic_id = t.id
      WHERE q.course_id = ? AND q.techniques LIKE ?
      ORDER BY RANDOM()
      LIMIT ?
    `).bind(courseId, `%"${body.technique}"%`, count);
      results = await stmt.all();
    } else if (body.topic_ids && body.topic_ids.length > 0) {
      const placeholders = body.topic_ids.map(() => "?").join(",");
      const stmt = c.env.DB.prepare(
        `SELECT q.*, t.name as topic_name FROM exam_questions q LEFT JOIN topics t ON q.topic_id = t.id WHERE q.course_id = ? AND q.topic_id IN (${placeholders}) ORDER BY RANDOM() LIMIT ?`
      ).bind(courseId, ...body.topic_ids, count);
      results = await stmt.all();
    } else {
      results = await c.env.DB.prepare("SELECT q.*, t.name as topic_name FROM exam_questions q LEFT JOIN topics t ON q.topic_id = t.id WHERE q.course_id = ? ORDER BY RANDOM() LIMIT ?").bind(courseId, count).all();
    }
    let creditsRemaining = null;
    if (!isUnlimitedPlan2(user)) {
      const chargeResult = await chargeCredits2(c.env.DB, userId, count, "question_view", "Practice questions");
      if (!chargeResult.ok && chargeResult.reason === "insufficient") {
        return insufficientCreditsResponse2(c, user, count, "question_practice");
      }
      if (!chargeResult.ok) {
        return c.json({ error: "Unable to charge credits right now" }, 500);
      }
      creditsRemaining = chargeResult.creditsRemaining;
    }
    return c.json({ questions: results.results ?? [], credits_remaining: creditsRemaining });
  });
  app2.get("/api/questions", requireAuth2, async (c) => {
    const userId = c.get("userId");
    const user = await ensureMonthlyCredits2(c.env.DB, userId);
    if (!user)
      return c.json({ error: "Not found" }, 404);
    const featureGate = assertFeatureAccess2(c, user, "question_library");
    if (featureGate)
      return featureGate;
    const courseId = normalizeCourseId(c.req.query("course_id"));
    if (!courseId)
      return c.json({ error: "Missing course_id" }, 400);
    const topicId = c.req.query("topic_id");
    const examId = c.req.query("exam_id");
    const limit = Number(c.req.query("limit") ?? 20);
    const whereClauses = ["q.course_id = ?"];
    const bindValues = [courseId];
    if (topicId) {
      whereClauses.push("q.topic_id = ?");
      bindValues.push(topicId);
    }
    if (examId) {
      whereClauses.push("q.exam_id = ?");
      bindValues.push(examId);
    }
    const query = `
    SELECT q.*, t.name as topic_name
    FROM exam_questions q
    LEFT JOIN topics t ON q.topic_id = t.id
    WHERE ${whereClauses.join(" AND ")}
    ORDER BY q.source_exam_year DESC, q.question_number ASC, q.id ASC
    LIMIT ?
  `;
    const results = await c.env.DB.prepare(query).bind(...bindValues, limit).all();
    return c.json({ questions: results.results ?? [] });
  });
  app2.get("/api/questions/:id", requireAuth2, async (c) => {
    const userId = c.get("userId");
    const user = await ensureMonthlyCredits2(c.env.DB, userId);
    if (!user)
      return c.json({ error: "Not found" }, 404);
    const featureGate = assertFeatureAccess2(c, user, "question_library");
    if (featureGate)
      return featureGate;
    const q = await c.env.DB.prepare("SELECT q.*, t.name as topic_name FROM exam_questions q LEFT JOIN topics t ON q.topic_id = t.id WHERE q.id = ?").bind(c.req.param("id")).first();
    if (!q)
      return c.json({ error: "Not found" }, 404);
    return c.json({ question: q });
  });
}
__name(registerCourseAnalysisRoutes, "registerCourseAnalysisRoutes");

// worker/src/routes/midtermRoutes.ts
function registerMidtermRoutes(app2, deps) {
  const {
    requireAuth: requireAuth2,
    json: json2,
    ensureMonthlyCredits: ensureMonthlyCredits2,
    ensureUserMidtermsTable: ensureUserMidtermsTable2,
    assertEntitled: assertEntitled2,
    getMidtermFeatureRequirement: getMidtermFeatureRequirement2,
    resolveMidtermCreditCost: resolveMidtermCreditCost2,
    resolveMidtermQuestionCount: resolveMidtermQuestionCount2,
    nowTs: nowTs2,
    generateId: generateId2,
    isUnlimitedPlan: isUnlimitedPlan2,
    chargeCredits: chargeCredits2,
    insufficientCreditsResponse: insufficientCreditsResponse2
  } = deps;
  function normalizeCourseId(raw2) {
    const value = (raw2 || "calc2").toLowerCase();
    const aliases = {
      mth240: "calc2",
      "calculus-2": "calc2",
      calculus2: "calc2"
    };
    return aliases[value] || value;
  }
  __name(normalizeCourseId, "normalizeCourseId");
  app2.get("/api/midterm/presets", async (c) => {
    return c.json({
      presets: [
        {
          id: "balanced",
          name: "Balanced Practice",
          description: "Well-rounded mix covering all areas equally. Great for regular practice sessions.",
          creditCost: 3,
          questionCount: 7,
          estimatedTime: 75,
          difficultyDistribution: { easy: 25, medium: 50, hard: 25 },
          color: "blueprint-navy"
        },
        {
          id: "cram",
          name: "Cram Mode",
          description: "Quick review focusing on recent material. Shorter, more manageable session.",
          creditCost: 2,
          questionCount: 5,
          estimatedTime: 45,
          difficultyDistribution: { easy: 40, medium: 40, hard: 20 },
          color: "yellow-500"
        },
        {
          id: "weakness",
          name: "Weakness Drill",
          description: "Focus on sections where you need the most practice. More questions, deeper dive.",
          creditCost: 3,
          questionCount: 10,
          estimatedTime: 90,
          difficultyDistribution: { easy: 20, medium: 50, hard: 30 },
          color: "stamp-red"
        },
        {
          id: "technique",
          name: "Technique Mastery",
          description: "Drill specific techniques until mastered. Choose the techniques you want to focus on.",
          creditCost: 3,
          questionCount: 8,
          estimatedTime: 60,
          difficultyDistribution: { easy: 30, medium: 50, hard: 20 },
          color: "purple-500"
        },
        {
          id: "exam",
          name: "Exam Simulation",
          description: "Matches real exam structure across the midterm topics.",
          creditCost: 3,
          questionCount: 7,
          estimatedTime: 90,
          difficultyDistribution: { easy: 20, medium: 50, hard: 30 },
          color: "green-600"
        },
        {
          id: "comprehensive",
          name: "Comprehensive Review",
          description: "Cover all topics thoroughly. Longer session for deep learning.",
          creditCost: 4,
          questionCount: 10,
          estimatedTime: 120,
          difficultyDistribution: { easy: 25, medium: 50, hard: 25 },
          color: "indigo-600"
        }
      ]
    });
  });
  app2.post("/api/midterm/generate", requireAuth2, async (c) => {
    const body = await json2(c);
    const courseId = normalizeCourseId(body.course_id);
    const config = body.config;
    const templateId = (typeof config?.id === "string" && config.id.length > 0 ? config.id : null) || (typeof body.difficulty === "string" && body.difficulty.length > 0 ? body.difficulty : "custom");
    const creditCost = resolveMidtermCreditCost2(templateId);
    let questionCount = resolveMidtermQuestionCount2(templateId, config?.questionCount);
    const userId = c.get("userId");
    const user = await ensureMonthlyCredits2(c.env.DB, userId);
    if (!user)
      return c.json({ error: "Not found" }, 404);
    await ensureUserMidtermsTable2(c.env.DB);
    const featureRequirement = getMidtermFeatureRequirement2(config, templateId);
    const entitlementGate = assertEntitled2(c, user, {
      feature: featureRequirement,
      creditsNeeded: creditCost,
      action: "midterm_generate"
    });
    if (entitlementGate)
      return entitlementGate;
    const selectedQuestionIds = Array.from(
      new Set(
        (Array.isArray(body.selected_question_ids) ? body.selected_question_ids : config?.selected_question_ids || []).filter((id) => typeof id === "string" && id.length > 0)
      )
    );
    const selectedQuestionIdSet = new Set(selectedQuestionIds);
    const fallbackDist = body.difficulty === "easy" ? { easy: 70, medium: 30, hard: 0 } : body.difficulty === "hard" ? { easy: 0, medium: 30, hard: 70 } : { easy: 25, medium: 50, hard: 25 };
    const difficultyDistribution = config?.difficultyDistribution || fallbackDist;
    const normalizeDist = /* @__PURE__ */ __name((dist) => {
      const easy = Math.max(0, dist.easy ?? 0);
      const medium = Math.max(0, dist.medium ?? 0);
      const hard = Math.max(0, dist.hard ?? 0);
      const total = easy + medium + hard || 100;
      return { easy, medium, hard, total };
    }, "normalizeDist");
    const allocateCounts = /* @__PURE__ */ __name((total, dist) => {
      const { easy, medium, hard, total: sum } = normalizeDist(dist);
      const raw2 = {
        easy: total * easy / sum,
        medium: total * medium / sum,
        hard: total * hard / sum
      };
      const counts = {
        easy: Math.floor(raw2.easy),
        medium: Math.floor(raw2.medium),
        hard: Math.floor(raw2.hard)
      };
      let remaining = total - (counts.easy + counts.medium + counts.hard);
      const remainders = [
        { key: "easy", value: raw2.easy - counts.easy },
        { key: "medium", value: raw2.medium - counts.medium },
        { key: "hard", value: raw2.hard - counts.hard }
      ].sort((a, b) => b.value - a.value);
      for (let i = 0; i < remaining; i++) {
        const key = remainders[i % remainders.length].key;
        counts[key] += 1;
      }
      return counts;
    }, "allocateCounts");
    const parseTechniques = /* @__PURE__ */ __name((raw2) => {
      if (!raw2)
        return [];
      if (Array.isArray(raw2))
        return raw2;
      try {
        const parsed = JSON.parse(raw2);
        return Array.isArray(parsed) ? parsed : [];
      } catch {
        return [];
      }
    }, "parseTechniques");
    const filters = config?.filters || {};
    const includeSections = config?.sections || filters.includeSections || [];
    const focusTechniques = filters.focusTechniques || [];
    const excludeTechniques = filters.excludeTechniques || [];
    const minExamFrequency = filters.minExamFrequency ?? 0;
    const examId = typeof config?.examId === "string" && config.examId.length > 0 ? config.examId : null;
    const examIds = Array.from(
      new Set(
        (Array.isArray(config?.examIds) ? config.examIds : []).filter((id) => typeof id === "string" && id.length > 0)
      )
    );
    const persistMidtermSession = /* @__PURE__ */ __name(async (midtermId2, questionIds, templateType, configPayload) => {
      const now = nowTs2();
      await c.env.DB.prepare(
        `INSERT INTO user_midterms (
        id, user_id, course_id, name, template_type, config_json, question_ids,
        current_question_index, time_spent_seconds, status, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      ).bind(
        midtermId2,
        userId,
        courseId,
        configPayload?.name || templateType,
        templateType,
        JSON.stringify(configPayload || {}),
        JSON.stringify(questionIds),
        0,
        0,
        "in_progress",
        now,
        now
      ).run();
    }, "persistMidtermSession");
    const requestedExamIds = examId ? Array.from(/* @__PURE__ */ new Set([...examIds, examId])) : examIds;
    if (requestedExamIds.length > 0) {
      const examPlaceholders = requestedExamIds.map(() => "?").join(",");
      const examQuestions = await c.env.DB.prepare(
        `SELECT q.*, t.name as topic_name
       FROM exam_questions q
       LEFT JOIN topics t ON q.topic_id = t.id
       WHERE q.course_id = ? AND q.exam_id IN (${examPlaceholders})
       ORDER BY q.source_exam_year DESC, q.source_exam_type ASC, q.question_number ASC`
      ).bind(courseId, ...requestedExamIds).all();
      let candidates2 = examQuestions.results || [];
      if (candidates2.length === 0) {
        return c.json({ error: "No questions found for this exam" }, 404);
      }
      if (selectedQuestionIdSet.size > 0) {
        const byId = new Map(candidates2.map((candidate) => [candidate.id, candidate]));
        candidates2 = selectedQuestionIds.map((id) => byId.get(id)).filter(Boolean);
        if (candidates2.length === 0) {
          return c.json({ error: "Selected questions were not found for this exam" }, 400);
        }
      }
      const questions = candidates2.map((q) => ({
        id: q.id,
        question_text: q.question_text,
        solution_steps: q.solution_steps,
        answer: q.answer,
        section: q.section,
        topic_id: q.topic_id,
        topic_name: q.topic_name,
        difficulty: q.difficulty,
        points: q.points,
        source_exam_year: q.source_exam_year,
        source_exam_type: q.source_exam_type
      }));
      const midtermId2 = generateId2();
      const templateType = config?.id || body.difficulty || "exam";
      const resolvedConfig = {
        ...config || {},
        examId,
        examIds: requestedExamIds,
        selected_question_ids: selectedQuestionIds,
        questionCount: questions.length
      };
      try {
        await persistMidtermSession(midtermId2, questions.map((q) => q.id), templateType, resolvedConfig);
      } catch (error) {
        console.error("Failed to persist full-exam midterm session", error);
        return c.json({ error: "Unable to save this midterm session" }, 500);
      }
      let creditsRemaining2 = null;
      if (!isUnlimitedPlan2(user)) {
        const chargeResult = await chargeCredits2(
          c.env.DB,
          userId,
          creditCost,
          "midterm",
          config?.name || `Full exam: ${requestedExamIds.join(", ")}`
        );
        if (!chargeResult.ok) {
          await c.env.DB.prepare("DELETE FROM user_midterms WHERE id = ? AND user_id = ?").bind(midtermId2, userId).run();
        }
        if (!chargeResult.ok && chargeResult.reason === "insufficient") {
          return insufficientCreditsResponse2(c, user, creditCost, "midterm_generate");
        }
        if (!chargeResult.ok) {
          return c.json({ error: "Unable to charge credits right now" }, 500);
        }
        creditsRemaining2 = chargeResult.creditsRemaining;
      }
      return c.json({
        questions,
        midterm_id: midtermId2,
        credits_remaining: creditsRemaining2
      });
    }
    let query = `
    SELECT q.*, t.name as topic_name
    FROM exam_questions q
    LEFT JOIN topics t ON q.topic_id = t.id
    LEFT JOIN exams e ON q.exam_id = e.id
    WHERE q.course_id = ?
      AND (
        LOWER(COALESCE(q.source_exam_type, '')) LIKE '%midterm%'
        OR LOWER(COALESCE(e.exam_type, '')) LIKE '%midterm%'
      )
  `;
    const queryParams = [courseId];
    if (includeSections && includeSections.length > 0) {
      const sectionPlaceholders = includeSections.map(() => "?").join(",");
      query += ` AND q.section IN (${sectionPlaceholders})`;
      queryParams.push(...includeSections);
    }
    const allQuestions = await c.env.DB.prepare(query).bind(...queryParams).all();
    let candidates = allQuestions.results || [];
    if (candidates.length === 0) {
      return c.json({ error: "No midterm exam-bank questions available for this course" }, 404);
    }
    if (focusTechniques.length > 0) {
      candidates = candidates.filter((q) => {
        const techs = parseTechniques(q.techniques);
        return techs.some((t) => focusTechniques.includes(t));
      });
    }
    if (excludeTechniques.length > 0) {
      candidates = candidates.filter((q) => {
        const techs = parseTechniques(q.techniques);
        return !techs.some((t) => excludeTechniques.includes(t));
      });
    }
    if (minExamFrequency > 0 && candidates.length > 0) {
      const signatureFor = /* @__PURE__ */ __name((q) => q.canonical_form && String(q.canonical_form).trim() || `${q.topic_id || "unknown"}|${q.section || "unknown"}`, "signatureFor");
      const counts = /* @__PURE__ */ new Map();
      for (const q of candidates) {
        const sig = signatureFor(q);
        counts.set(sig, (counts.get(sig) ?? 0) + 1);
      }
      const total = candidates.length;
      candidates = candidates.filter((q) => {
        const sig = signatureFor(q);
        const ratio = (counts.get(sig) ?? 0) / total;
        return ratio >= minExamFrequency;
      });
    }
    let selectedQuestions = [];
    if (selectedQuestionIdSet.size > 0) {
      const byId = new Map(candidates.map((candidate) => [candidate.id, candidate]));
      selectedQuestions = selectedQuestionIds.map((id) => byId.get(id)).filter(Boolean);
      if (selectedQuestions.length === 0) {
        return c.json({ error: "Selected questions were not found for this course" }, 400);
      }
      questionCount = selectedQuestions.length;
    } else {
      const computeScore = /* @__PURE__ */ __name((q) => {
        if (!config?.weights)
          return Math.random() * 0.01;
        let score = 0;
        const year = q.source_exam_year || 2015;
        if (year >= 2024)
          score += config.weights.recency * 1;
        else if (year >= 2020)
          score += config.weights.recency * 0.5;
        else
          score += config.weights.recency * 0.25;
        if (q.canonical_form && q.canonical_form.length > 10)
          score += config.weights.repetition * 0.7;
        score += config.weights.coverage * 0.5;
        score += config.weights.difficulty * (1 - Math.abs(q.difficulty - 3) / 5);
        return score + Math.random() * 0.01;
      }, "computeScore");
      const scored = candidates.map((q) => ({ ...q, _score: computeScore(q) }));
      const counts = allocateCounts(questionCount, difficultyDistribution);
      const byBucket = {
        easy: scored.filter((q) => (q.difficulty ?? 3) <= 2),
        medium: scored.filter((q) => (q.difficulty ?? 3) === 3),
        hard: scored.filter((q) => (q.difficulty ?? 3) >= 4)
      };
      const selectedIds = /* @__PURE__ */ new Set();
      const pickFrom = /* @__PURE__ */ __name((list, n) => {
        const available = list.filter((q) => !selectedIds.has(q.id)).sort((a, b) => b._score - a._score);
        const chosen = available.slice(0, n);
        chosen.forEach((q) => selectedIds.add(q.id));
        return chosen;
      }, "pickFrom");
      selectedQuestions = selectedQuestions.concat(pickFrom(byBucket.easy, counts.easy));
      selectedQuestions = selectedQuestions.concat(pickFrom(byBucket.medium, counts.medium));
      selectedQuestions = selectedQuestions.concat(pickFrom(byBucket.hard, counts.hard));
      if (selectedQuestions.length < questionCount) {
        const remaining = scored.filter((q) => !selectedIds.has(q.id)).sort((a, b) => b._score - a._score);
        selectedQuestions = selectedQuestions.concat(remaining.slice(0, questionCount - selectedQuestions.length));
      }
    }
    const midtermId = crypto.randomUUID();
    try {
      await persistMidtermSession(
        midtermId,
        selectedQuestions.map((q) => q.id),
        config?.id || body.difficulty || "custom",
        {
          ...config || { id: body.difficulty || "custom" },
          selected_question_ids: selectedQuestionIds,
          questionCount
        }
      );
    } catch (error) {
      console.error("Failed to persist midterm session", error);
      return c.json({ error: "Unable to save this midterm session" }, 500);
    }
    let creditsRemaining = null;
    if (!isUnlimitedPlan2(user)) {
      const chargeResult = await chargeCredits2(
        c.env.DB,
        userId,
        creditCost,
        "midterm",
        config?.name || `Midterm ${body.difficulty || "custom"}`
      );
      if (!chargeResult.ok) {
        await c.env.DB.prepare("DELETE FROM user_midterms WHERE id = ? AND user_id = ?").bind(midtermId, userId).run();
      }
      if (!chargeResult.ok && chargeResult.reason === "insufficient") {
        return insufficientCreditsResponse2(c, user, creditCost, "midterm_generate");
      }
      if (!chargeResult.ok) {
        return c.json({ error: "Unable to charge credits right now" }, 500);
      }
      creditsRemaining = chargeResult.creditsRemaining;
    }
    return c.json({
      midterm_id: midtermId,
      questions: selectedQuestions,
      config: config || { id: body.difficulty || "custom", name: body.difficulty || "Custom" },
      credits_remaining: isUnlimitedPlan2(user) ? null : creditsRemaining
    });
  });
  app2.get("/api/midterm/saved", requireAuth2, async (c) => {
    const userId = c.get("userId");
    const courseId = normalizeCourseId(c.req.query("course_id") || "calc2");
    const status = c.req.query("status") || "in_progress";
    const limit = Math.min(50, Math.max(1, Number(c.req.query("limit") || 20)));
    try {
      await ensureUserMidtermsTable2(c.env.DB);
      const result = await c.env.DB.prepare(
        `SELECT id, template_type, question_ids, current_question_index, time_spent_seconds, status, created_at, updated_at
       FROM user_midterms
       WHERE user_id = ? AND course_id = ? AND status = ?
       ORDER BY updated_at DESC
       LIMIT ?`
      ).bind(userId, courseId, status, limit).all();
      const sessions = (result.results ?? []).map((row) => {
        let questionIds = [];
        try {
          questionIds = JSON.parse(row.question_ids || "[]");
        } catch {
          questionIds = [];
        }
        return {
          id: row.id,
          template_type: row.template_type,
          question_count: questionIds.length,
          current_question_index: row.current_question_index ?? 0,
          time_spent_seconds: row.time_spent_seconds ?? 0,
          status: row.status ?? "in_progress",
          created_at: row.created_at,
          updated_at: row.updated_at
        };
      });
      return c.json({ sessions });
    } catch (error) {
      console.error("Failed to load saved midterm sessions", error);
      return c.json({ sessions: [] });
    }
  });
  app2.get("/api/midterm/:id", requireAuth2, async (c) => {
    const userId = c.get("userId");
    const midtermId = c.req.param("id");
    try {
      await ensureUserMidtermsTable2(c.env.DB);
      const session = await c.env.DB.prepare(
        `SELECT id, template_type, config_json, question_ids, current_question_index, time_spent_seconds, status
       FROM user_midterms
       WHERE id = ? AND user_id = ?`
      ).bind(midtermId, userId).first();
      if (!session)
        return c.json({ error: "Midterm not found" }, 404);
      let questionIds = [];
      try {
        questionIds = JSON.parse(session.question_ids || "[]");
      } catch {
        questionIds = [];
      }
      if (questionIds.length === 0) {
        return c.json({
          session: {
            id: session.id,
            template_type: session.template_type,
            current_question_index: session.current_question_index ?? 0,
            time_spent_seconds: session.time_spent_seconds ?? 0,
            status: session.status ?? "in_progress"
          },
          questions: []
        });
      }
      const placeholders = questionIds.map(() => "?").join(",");
      const result = await c.env.DB.prepare(
        `SELECT q.*, t.name as topic_name
       FROM exam_questions q
       LEFT JOIN topics t ON q.topic_id = t.id
       WHERE q.id IN (${placeholders})`
      ).bind(...questionIds).all();
      const byId = /* @__PURE__ */ new Map();
      (result.results ?? []).forEach((q) => byId.set(q.id, q));
      const orderedQuestions = questionIds.map((id) => byId.get(id)).filter(Boolean);
      return c.json({
        session: {
          id: session.id,
          template_type: session.template_type,
          config: session.config_json ? JSON.parse(session.config_json) : null,
          current_question_index: session.current_question_index ?? 0,
          time_spent_seconds: session.time_spent_seconds ?? 0,
          status: session.status ?? "in_progress"
        },
        questions: orderedQuestions
      });
    } catch (error) {
      console.error("Failed to load saved midterm detail", error);
      return c.json({ error: "Unable to load saved midterm" }, 500);
    }
  });
  app2.post("/api/midterm/:id/progress", requireAuth2, async (c) => {
    const userId = c.get("userId");
    const midtermId = c.req.param("id");
    const body = await json2(c);
    try {
      await ensureUserMidtermsTable2(c.env.DB);
      const updates = [];
      const params = [];
      if (typeof body.current_question_index === "number") {
        updates.push("current_question_index = ?");
        params.push(Math.max(0, body.current_question_index));
      }
      if (typeof body.time_spent_seconds === "number") {
        updates.push("time_spent_seconds = ?");
        params.push(Math.max(0, body.time_spent_seconds));
      }
      if (body.status && ["in_progress", "completed", "abandoned"].includes(body.status)) {
        updates.push("status = ?");
        params.push(body.status);
        if (body.status === "completed") {
          updates.push("completed_at = ?");
          params.push(nowTs2());
        }
      }
      updates.push("updated_at = ?");
      params.push(nowTs2());
      if (updates.length === 1) {
        return c.json({ success: true });
      }
      params.push(midtermId, userId);
      const res = await c.env.DB.prepare(
        `UPDATE user_midterms
       SET ${updates.join(", ")}
       WHERE id = ? AND user_id = ?`
      ).bind(...params).run();
      return c.json({ success: true, updated: res.success });
    } catch (error) {
      console.error("Failed to save midterm progress", error);
      return c.json({ error: "Unable to save progress" }, 500);
    }
  });
  app2.post("/api/midterm/:id/delete", requireAuth2, async (c) => {
    const userId = c.get("userId");
    const midtermId = c.req.param("id");
    try {
      await ensureUserMidtermsTable2(c.env.DB);
      await c.env.DB.prepare(
        `DELETE FROM user_midterms WHERE id = ? AND user_id = ?`
      ).bind(midtermId, userId).run();
      return c.json({ success: true });
    } catch (error) {
      console.error("Failed to delete midterm", error);
      return c.json({ error: "Unable to delete midterm" }, 500);
    }
  });
}
__name(registerMidtermRoutes, "registerMidtermRoutes");

// worker/src/routes/publicCatalogRoutes.ts
function registerPublicCatalogRoutes(app2, deps) {
  const {
    ensurePatternWorkbenchSeeded: ensurePatternWorkbenchSeeded2,
    toPatternWorkbenchDto: toPatternWorkbenchDto2
  } = deps;
  function normalizeCourseId(raw2) {
    const value = (raw2 || "calc2").toLowerCase();
    const aliases = {
      mth240: "calc2",
      "calculus-2": "calc2",
      calculus2: "calc2"
    };
    return aliases[value] || value;
  }
  __name(normalizeCourseId, "normalizeCourseId");
  app2.get("/api/health", (c) => {
    return c.json({
      name: "Arkived API",
      version: "1.0.0",
      environment: c.env.ENVIRONMENT,
      status: "healthy"
    });
  });
  app2.get("/api/topics", async (c) => {
    const topics = await c.env.DB.prepare(`
    SELECT t.*, COUNT(q.id) as question_count
    FROM topics t
    LEFT JOIN exam_questions q ON t.id = q.topic_id
    WHERE t.course_id = 'calc2'
    GROUP BY t.id
    HAVING COUNT(q.id) > 0
    ORDER BY COUNT(q.id) DESC
  `).all();
    return c.json({ topics: topics.results ?? [] });
  });
  app2.get("/api/stats", async (c) => {
    const db = c.env.DB;
    const courseId = normalizeCourseId(c.req.query("course_id"));
    try {
      const questionsCount = await db.prepare(
        "SELECT COUNT(*) as count FROM exam_questions WHERE course_id = ?"
      ).bind(courseId).first();
      const examStats = await db.prepare(`
      SELECT 
        COUNT(*) as exam_count,
        MIN(year) as min_year,
        MAX(year) as max_year
      FROM exams WHERE course_id = ?
    `).bind(courseId).first();
      const topicCount = await db.prepare(`
      SELECT COUNT(DISTINCT topic_id) as count 
      FROM exam_questions WHERE course_id = ? AND topic_id IS NOT NULL
    `).bind(courseId).first();
      const difficultyDist = await db.prepare(`
      SELECT 
        SUM(CASE WHEN difficulty <= 2 THEN 1 ELSE 0 END) as easy,
        SUM(CASE WHEN difficulty = 3 THEN 1 ELSE 0 END) as medium,
        SUM(CASE WHEN difficulty >= 4 THEN 1 ELSE 0 END) as hard
      FROM exam_questions WHERE course_id = ?
    `).bind(courseId).first();
      const topTopic = await db.prepare(`
      SELECT t.name, COUNT(*) as count
      FROM exam_questions q
      JOIN topics t ON q.topic_id = t.id
      WHERE q.course_id = ?
      GROUP BY q.topic_id
      ORDER BY count DESC
      LIMIT 1
    `).bind(courseId).first();
      return c.json({
        total_questions: questionsCount?.count ?? 0,
        exam_count: examStats?.exam_count ?? 0,
        year_range: {
          min: examStats?.min_year ?? 2015,
          max: examStats?.max_year ?? 2025
        },
        topic_count: topicCount?.count ?? 0,
        difficulty_distribution: {
          easy: difficultyDist?.easy ?? 0,
          medium: difficultyDist?.medium ?? 0,
          hard: difficultyDist?.hard ?? 0
        },
        top_topic: topTopic ? { name: topTopic.name, count: topTopic.count } : null
      });
    } catch (error) {
      console.error("Stats error:", error);
      return c.json({ error: "Failed to fetch stats" }, 500);
    }
  });
  app2.get("/api/questions/public", async (c) => {
    const limit = Number(c.req.query("limit") ?? 20);
    const courseId = normalizeCourseId(c.req.query("course_id"));
    const topicId = c.req.query("topic_id");
    const examId = c.req.query("exam_id");
    const whereClauses = ["q.course_id = ?"];
    const bindValues = [courseId];
    if (topicId) {
      whereClauses.push("q.topic_id = ?");
      bindValues.push(topicId);
    }
    if (examId) {
      whereClauses.push("q.exam_id = ?");
      bindValues.push(examId);
    }
    const results = await c.env.DB.prepare(`
    SELECT q.*, t.name as topic_name
    FROM exam_questions q
    LEFT JOIN topics t ON q.topic_id = t.id
    WHERE ${whereClauses.join(" AND ")}
    ORDER BY q.source_exam_year DESC, q.question_number ASC, q.id ASC
    LIMIT ?
  `).bind(...bindValues, limit).all();
    return c.json({ questions: results.results ?? [] });
  });
  app2.get("/api/pattern-workbench/patterns", async (c) => {
    const courseId = normalizeCourseId(c.req.query("course_id"));
    await ensurePatternWorkbenchSeeded2(c.env.DB, courseId);
    const results = await c.env.DB.prepare(`
    SELECT *
    FROM pattern_workbench_patterns
    WHERE course_id = ?
    ORDER BY id ASC
  `).bind(courseId).all();
    const patterns = (results.results ?? []).map((row) => toPatternWorkbenchDto2(row));
    return c.json({ patterns });
  });
  app2.get("/api/pattern-workbench/patterns/:patternId", async (c) => {
    const courseId = normalizeCourseId(c.req.query("course_id"));
    const patternId = c.req.param("patternId");
    await ensurePatternWorkbenchSeeded2(c.env.DB, courseId);
    const row = await c.env.DB.prepare(`
    SELECT *
    FROM pattern_workbench_patterns
    WHERE course_id = ? AND id = ?
    LIMIT 1
  `).bind(courseId, patternId).first();
    if (!row) {
      return c.json({ error: "Pattern not found" }, 404);
    }
    return c.json({ pattern: toPatternWorkbenchDto2(row) });
  });
  app2.get("/api/topics/:topicId/public", async (c) => {
    const topicId = c.req.param("topicId");
    const db = c.env.DB;
    const topic = await db.prepare("SELECT * FROM topics WHERE id = ?").bind(topicId).first();
    if (!topic)
      return c.json({ error: "Topic not found" }, 404);
    const questionsResult = await db.prepare(`
    SELECT q.*, e.year, e.semester, e.exam_type
    FROM exam_questions q
    LEFT JOIN exams e ON q.exam_id = e.id
    WHERE q.topic_id = ?
    ORDER BY q.difficulty ASC
    LIMIT 5
  `).bind(topicId).all();
    const topicAppearances = await db.prepare("SELECT COUNT(*) as count FROM exam_questions WHERE topic_id = ?").bind(topicId).first();
    const totalExamsResult = await db.prepare("SELECT COUNT(DISTINCT exam_id) as count FROM exam_questions WHERE course_id = ?").bind(topic.course_id).first();
    const stats = await db.prepare(`
    SELECT AVG(difficulty) as avg_difficulty, AVG(points) as avg_points
    FROM exam_questions WHERE topic_id = ?
  `).bind(topicId).first();
    return c.json({
      topic: {
        ...topic,
        appearances: topicAppearances?.count ?? 0,
        totalExams: totalExamsResult?.count ?? 5,
        avgDifficulty: Math.round(stats?.avg_difficulty ?? 3),
        avgPoints: Math.round(stats?.avg_points ?? 10)
      },
      questions: questionsResult.results ?? [],
      analysis: {
        frequency: topicAppearances?.count ?? 0,
        avgDifficulty: Math.round(stats?.avg_difficulty ?? 3),
        avgPoints: Math.round(stats?.avg_points ?? 10),
        studyTips: [
          `Focus on ${topic.name} patterns that appear across multiple exams.`,
          `Practice ${topicAppearances?.count ?? 0} available questions to master this topic.`
        ]
      }
    });
  });
}
__name(registerPublicCatalogRoutes, "registerPublicCatalogRoutes");

// worker/src/routes/publicMiscRoutes.ts
function registerPublicMiscRoutes(app2, deps) {
  const {
    requireAuth: requireAuth2,
    ensureMonthlyCredits: ensureMonthlyCredits2,
    assertFeatureAccess: assertFeatureAccess2
  } = deps;
  function normalizeCourseId(raw2) {
    const value = (raw2 || "calc2").toLowerCase();
    const aliases = {
      mth240: "calc2",
      "calculus-2": "calc2",
      calculus2: "calc2"
    };
    return aliases[value] || value;
  }
  __name(normalizeCourseId, "normalizeCourseId");
  app2.get("/api/featured-question", async (c) => {
    const question = await c.env.DB.prepare(`
    SELECT q.*, t.name as topic_name, e.year as exam_year, e.semester as exam_semester, e.exam_type
    FROM exam_questions q
    LEFT JOIN topics t ON q.topic_id = t.id
    LEFT JOIN exams e ON q.exam_id = e.id
    WHERE q.difficulty >= 3 AND q.difficulty <= 4
    ORDER BY RANDOM()
    LIMIT 1
  `).first();
    if (!question)
      return c.json({ error: "No questions available" }, 404);
    return c.json({ question });
  });
  app2.post("/api/contact", async (c) => {
    try {
      const body = await c.req.json();
      const { name, email, subject, message, errorDetails } = body;
      if (!name || !email || !message) {
        return c.json({ error: "Name, email, and message are required" }, 400);
      }
      const id = crypto.randomUUID();
      const pageUrl = c.req.header("Referer") || "";
      const userAgent = c.req.header("User-Agent") || "";
      await c.env.DB.prepare(`
      INSERT INTO contact_submissions (id, name, email, subject, message, page_url, user_agent, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, 'new')
    `).bind(
        id,
        name,
        email,
        subject || "No subject",
        message + (errorDetails ? `

Error Details: ${errorDetails}` : ""),
        pageUrl,
        userAgent
      ).run();
      return c.json({
        success: true,
        message: "Your message has been sent. We'll get back to you soon."
      });
    } catch (error) {
      console.error("Contact form error:", error);
      return c.json({ error: "Failed to send message. Please try again." }, 500);
    }
  });
  app2.get("/api/courses/:id/exams", requireAuth2, async (c) => {
    const courseId = normalizeCourseId(c.req.param("id"));
    const exams = await c.env.DB.prepare(`
    SELECT e.*, COUNT(q.id) as question_count,
      CASE WHEN LOWER(COALESCE(e.exam_type, '')) LIKE '%mock%' THEN 1 ELSE 0 END as is_mock
    FROM exams e
    LEFT JOIN exam_questions q ON e.id = q.exam_id
    WHERE e.course_id = ?
      AND (e.exam_type IS NULL OR e.exam_type != 'Practice')
    GROUP BY e.id
    HAVING COUNT(q.id) > 0
    ORDER BY e.year DESC, is_mock DESC, e.exam_type ASC
  `).bind(courseId).all();
    return c.json({ exams: exams.results ?? [] });
  });
  app2.get("/api/exams/:examId/questions", requireAuth2, async (c) => {
    const examId = c.req.param("examId");
    const questions = await c.env.DB.prepare(`
    SELECT q.*, t.name as topic_name
    FROM exam_questions q
    LEFT JOIN topics t ON q.topic_id = t.id
    WHERE q.exam_id = ?
    ORDER BY q.question_number ASC
  `).bind(examId).all();
    return c.json({ questions: questions.results ?? [] });
  });
  app2.get("/api/courses/:id/stats", requireAuth2, async (c) => {
    const courseId = normalizeCourseId(c.req.param("id"));
    const examCount = await c.env.DB.prepare(`
    SELECT COUNT(*) as count FROM exams WHERE course_id = ?
  `).bind(courseId).first();
    const questionCount = await c.env.DB.prepare(`
    SELECT COUNT(*) as count FROM exam_questions WHERE course_id = ?
  `).bind(courseId).first();
    return c.json({
      exams: examCount?.count ?? 0,
      questions: questionCount?.count ?? 0
    });
  });
  app2.get("/api/courses/:id/questions", requireAuth2, async (c) => {
    const userId = c.get("userId");
    const user = await ensureMonthlyCredits2(c.env.DB, userId);
    if (!user)
      return c.json({ error: "Not found" }, 404);
    const featureGate = assertFeatureAccess2(c, user, "question_library");
    if (featureGate)
      return featureGate;
    const courseId = normalizeCourseId(c.req.param("id"));
    const limit = Number(c.req.query("limit") ?? 50);
    const results = await c.env.DB.prepare(
      "SELECT q.*, t.name as topic_name FROM exam_questions q LEFT JOIN topics t ON q.topic_id = t.id WHERE q.course_id = ? LIMIT ?"
    ).bind(courseId, limit).all();
    return c.json({ questions: results.results ?? [] });
  });
}
__name(registerPublicMiscRoutes, "registerPublicMiscRoutes");

// worker/src/routes/stripeRoutes.ts
function registerStripeRoutes(app2, deps) {
  const {
    requireTrustedOrigin: requireTrustedOrigin2,
    requireAuth: requireAuth2,
    json: json2,
    nowTs: nowTs2,
    stripeApiRequest: stripeApiRequest2,
    getRequestOrigin: getRequestOrigin2,
    setUserPaidPlan: setUserPaidPlan2,
    setUserFreePlan: setUserFreePlan2,
    verifyStripeWebhookSignature: verifyStripeWebhookSignature2
  } = deps;
  const parsePaidPlan = /* @__PURE__ */ __name((raw2) => {
    if (raw2 === "starter" || raw2 === "unlimited")
      return raw2;
    return null;
  }, "parsePaidPlan");
  const getPlanFromPriceId = /* @__PURE__ */ __name((env, priceId) => {
    if (!priceId)
      return null;
    if (env.STRIPE_PRICE_ID_STARTER && priceId === env.STRIPE_PRICE_ID_STARTER)
      return "starter";
    if (env.STRIPE_PRICE_ID_UNLIMITED && priceId === env.STRIPE_PRICE_ID_UNLIMITED)
      return "unlimited";
    return null;
  }, "getPlanFromPriceId");
  const resolvePlanFromSubscription = /* @__PURE__ */ __name(async (env, subscriptionId) => {
    if (!subscriptionId || !env.STRIPE_SECRET_KEY)
      return null;
    const subscription = await stripeApiRequest2(
      env.STRIPE_SECRET_KEY,
      "GET",
      `/subscriptions/${subscriptionId}`
    );
    const priceId = subscription.items?.data?.[0]?.price?.id;
    const planFromPrice = getPlanFromPriceId(env, priceId);
    if (planFromPrice)
      return planFromPrice;
    return parsePaidPlan(subscription.metadata?.plan);
  }, "resolvePlanFromSubscription");
  const resolveSubscriptionIdForUser = /* @__PURE__ */ __name(async (env, db, userId, stripeSubscriptionId, stripeCustomerId) => {
    if (!env.STRIPE_SECRET_KEY)
      return null;
    if (stripeSubscriptionId)
      return stripeSubscriptionId;
    if (!stripeCustomerId)
      return null;
    const subscriptions = await stripeApiRequest2(
      env.STRIPE_SECRET_KEY,
      "GET",
      `/subscriptions?customer=${encodeURIComponent(stripeCustomerId)}&status=all&limit=10`
    );
    const candidates = subscriptions.data ?? [];
    const active = candidates.find(
      (sub) => sub.status === "active" || sub.status === "trialing" || sub.status === "past_due" || sub.status === "unpaid"
    );
    const resolved = active?.id ?? candidates[0]?.id ?? null;
    if (resolved) {
      await db.prepare("UPDATE users SET stripe_subscription_id = ?, updated_at = ? WHERE id = ?").bind(resolved, nowTs2(), userId).run();
    }
    return resolved;
  }, "resolveSubscriptionIdForUser");
  app2.post("/api/stripe/create-checkout", requireTrustedOrigin2, requireAuth2, async (c) => {
    const userId = c.get("userId");
    const db = c.env.DB;
    try {
      if (!c.env.STRIPE_SECRET_KEY) {
        return c.json({ error: "Stripe is not configured on server" }, 500);
      }
      const body = await json2(c);
      const plan = parsePaidPlan(body.plan || "unlimited");
      if (!plan) {
        return c.json({ error: "Invalid plan selected" }, 400);
      }
      const priceId = plan === "starter" ? c.env.STRIPE_PRICE_ID_STARTER : c.env.STRIPE_PRICE_ID_UNLIMITED;
      if (!priceId) {
        return c.json({ error: `${plan} plan checkout is not configured on server` }, 500);
      }
      const user = await db.prepare("SELECT email, stripe_customer_id FROM users WHERE id = ?").bind(userId).first();
      if (!user) {
        return c.json({ error: "User not found" }, 404);
      }
      let customerId = user.stripe_customer_id;
      if (!customerId) {
        let customer;
        try {
          customer = await stripeApiRequest2(
            c.env.STRIPE_SECRET_KEY,
            "POST",
            "/customers",
            {
              email: user.email,
              "metadata[userId]": userId
            }
          );
        } catch (stripeError) {
          throw new Error(`Failed to create Stripe customer: ${stripeError.message}`);
        }
        customerId = customer.id;
        await db.prepare("UPDATE users SET stripe_customer_id = ?, updated_at = ? WHERE id = ?").bind(customerId, nowTs2(), userId).run();
      }
      const origin = getRequestOrigin2(c);
      let session;
      try {
        session = await stripeApiRequest2(
          c.env.STRIPE_SECRET_KEY,
          "POST",
          "/checkout/sessions",
          {
            customer: customerId,
            mode: "subscription",
            success_url: `${origin}/success?session_id={CHECKOUT_SESSION_ID}`,
            cancel_url: `${origin}/upgrade?payment=cancelled`,
            "line_items[0][price]": priceId,
            "line_items[0][quantity]": 1,
            client_reference_id: userId,
            "metadata[userId]": userId,
            "metadata[plan]": plan
          }
        );
      } catch (stripeError) {
        throw new Error(`Failed to create checkout session: ${stripeError.message}`);
      }
      return c.json({
        checkout_url: session.url,
        session_id: session.id
      });
    } catch (error) {
      console.error("Stripe checkout error:", error?.message || "Unknown error");
      return c.json({ error: "Failed to create checkout session", details: error?.message }, 500);
    }
  });
  app2.get("/api/stripe/session/:sessionId", requireAuth2, async (c) => {
    const userId = c.get("userId");
    const sessionId = c.req.param("sessionId");
    const db = c.env.DB;
    if (!c.env.STRIPE_SECRET_KEY) {
      return c.json({ error: "Stripe is not configured on server" }, 500);
    }
    try {
      const session = await stripeApiRequest2(
        c.env.STRIPE_SECRET_KEY,
        "GET",
        `/checkout/sessions/${sessionId}`
      );
      const sessionUserId = session.metadata?.userId || session.client_reference_id;
      if (!sessionUserId || sessionUserId !== userId) {
        return c.json({ error: "Forbidden" }, 403);
      }
      if (session.payment_status === "paid" || session.status === "complete") {
        const sessionPlan = parsePaidPlan(session.metadata?.plan);
        const resolvedPlan = sessionPlan || await resolvePlanFromSubscription(c.env, session.subscription);
        await setUserPaidPlan2(db, userId, resolvedPlan || "unlimited", {
          customerId: session.customer,
          subscriptionId: session.subscription,
          source: `Checkout session completed (${resolvedPlan || "unlimited"})`
        });
      }
      return c.json({
        id: session.id,
        status: session.status,
        payment_status: session.payment_status,
        applied_plan: parsePaidPlan(session.metadata?.plan)
      });
    } catch (error) {
      console.error("Stripe session lookup error:", error);
      return c.json({ error: "Failed to verify session", details: error.message }, 500);
    }
  });
  app2.get("/api/stripe/session/public/:sessionId", requireTrustedOrigin2, async (c) => {
    const sessionId = c.req.param("sessionId");
    const db = c.env.DB;
    if (!c.env.STRIPE_SECRET_KEY) {
      return c.json({ error: "Stripe is not configured on server" }, 500);
    }
    try {
      const session = await stripeApiRequest2(
        c.env.STRIPE_SECRET_KEY,
        "GET",
        `/checkout/sessions/${sessionId}`
      );
      const sessionUserId = session.metadata?.userId || session.client_reference_id;
      if (!sessionUserId) {
        return c.json({ error: "Invalid checkout session" }, 400);
      }
      if (session.payment_status === "paid" || session.status === "complete") {
        const sessionPlan = parsePaidPlan(session.metadata?.plan);
        const resolvedPlan = sessionPlan || await resolvePlanFromSubscription(c.env, session.subscription);
        await setUserPaidPlan2(db, sessionUserId, resolvedPlan || "unlimited", {
          customerId: session.customer,
          subscriptionId: session.subscription,
          source: `Public checkout session completed (${resolvedPlan || "unlimited"})`
        });
      }
      return c.json({
        id: session.id,
        status: session.status,
        payment_status: session.payment_status,
        applied_plan: parsePaidPlan(session.metadata?.plan)
      });
    } catch (error) {
      console.error("Public Stripe session lookup error:", error);
      return c.json({ error: "Failed to verify session", details: error.message }, 500);
    }
  });
  app2.post("/api/stripe/cancel-subscription", requireTrustedOrigin2, requireAuth2, async (c) => {
    const userId = c.get("userId");
    const db = c.env.DB;
    if (!c.env.STRIPE_SECRET_KEY) {
      return c.json({ error: "Stripe is not configured on server" }, 500);
    }
    try {
      const user = await db.prepare("SELECT stripe_subscription_id, stripe_customer_id FROM users WHERE id = ?").bind(userId).first();
      const subscriptionId = await resolveSubscriptionIdForUser(
        c.env,
        db,
        userId,
        user?.stripe_subscription_id,
        user?.stripe_customer_id
      );
      if (!subscriptionId) {
        return c.json({
          error: "No active subscription found",
          error_code: "no_active_subscription"
        }, 404);
      }
      await stripeApiRequest2(
        c.env.STRIPE_SECRET_KEY,
        "DELETE",
        `/subscriptions/${subscriptionId}`
      );
      await setUserFreePlan2(db, userId);
      return c.json({ success: true, message: "Subscription cancelled" });
    } catch (error) {
      console.error("Stripe cancel subscription error:", error);
      return c.json({ error: "Failed to cancel subscription", details: error.message }, 500);
    }
  });
  app2.post("/api/stripe/customer-portal", requireTrustedOrigin2, requireAuth2, async (c) => {
    const userId = c.get("userId");
    const db = c.env.DB;
    if (!c.env.STRIPE_SECRET_KEY) {
      return c.json({ error: "Stripe is not configured on server" }, 500);
    }
    try {
      const user = await db.prepare("SELECT stripe_customer_id FROM users WHERE id = ?").bind(userId).first();
      if (!user?.stripe_customer_id) {
        return c.json({
          error: "No customer record found",
          error_code: "no_stripe_customer"
        }, 404);
      }
      const origin = getRequestOrigin2(c);
      const session = await stripeApiRequest2(
        c.env.STRIPE_SECRET_KEY,
        "POST",
        "/billing_portal/sessions",
        {
          customer: user.stripe_customer_id,
          return_url: `${origin}/profile`
        }
      );
      return c.json({ url: session.url });
    } catch (error) {
      console.error("Stripe customer portal error:", error?.message || "Unknown error");
      return c.json({ error: "Failed to create customer portal session", details: error?.message }, 500);
    }
  });
  app2.get("/api/stripe/subscription", requireTrustedOrigin2, requireAuth2, async (c) => {
    const userId = c.get("userId");
    const db = c.env.DB;
    if (!c.env.STRIPE_SECRET_KEY) {
      return c.json({ error: "Stripe is not configured on server" }, 500);
    }
    try {
      const user = await db.prepare("SELECT stripe_customer_id, stripe_subscription_id, plan, unlimited_until FROM users WHERE id = ?").bind(userId).first();
      const subscriptionId = await resolveSubscriptionIdForUser(
        c.env,
        db,
        userId,
        user?.stripe_subscription_id,
        user?.stripe_customer_id
      );
      if (!subscriptionId) {
        return c.json({
          error: "No active subscription found",
          error_code: "no_active_subscription"
        }, 404);
      }
      const subscription = await stripeApiRequest2(
        c.env.STRIPE_SECRET_KEY,
        "GET",
        `/subscriptions/${subscriptionId}`
      );
      return c.json({
        id: subscription.id,
        status: subscription.status,
        current_period_end: subscription.current_period_end,
        current_period_start: subscription.current_period_start,
        cancel_at_period_end: subscription.cancel_at_period_end,
        canceled_at: subscription.canceled_at,
        plan_name: user?.plan ?? "starter",
        price: subscription.items.data[0]?.price.unit_amount ? subscription.items.data[0].price.unit_amount / 100 : 0
      });
    } catch (error) {
      console.error("Get subscription error:", error?.message || "Unknown error");
      return c.json({ error: "Failed to fetch subscription", details: error?.message }, 500);
    }
  });
  app2.get("/api/stripe/invoices", requireTrustedOrigin2, requireAuth2, async (c) => {
    const userId = c.get("userId");
    const db = c.env.DB;
    if (!c.env.STRIPE_SECRET_KEY) {
      return c.json({ error: "Stripe is not configured on server" }, 500);
    }
    try {
      const user = await db.prepare("SELECT stripe_customer_id FROM users WHERE id = ?").bind(userId).first();
      if (!user?.stripe_customer_id) {
        return c.json({ invoices: [] });
      }
      const invoices = await stripeApiRequest2(
        c.env.STRIPE_SECRET_KEY,
        "GET",
        `/invoices?customer=${user.stripe_customer_id}&limit=10`
      );
      return c.json({
        invoices: invoices.data.map((inv) => ({
          id: inv.id,
          number: inv.number,
          status: inv.status,
          amount: inv.amount_due / 100,
          amount_paid: inv.amount_paid / 100,
          currency: inv.currency,
          date: inv.created,
          period_end: inv.period_end,
          pdf_url: inv.invoice_pdf,
          hosted_url: inv.hosted_invoice_url
        }))
      });
    } catch (error) {
      console.error("Get invoices error:", error?.message || "Unknown error");
      return c.json({ error: "Failed to fetch invoices", details: error?.message }, 500);
    }
  });
  app2.post("/api/stripe/webhook", async (c) => {
    const db = c.env.DB;
    if (!c.env.STRIPE_WEBHOOK_SECRET) {
      return c.json({ error: "Stripe webhook secret not configured" }, 500);
    }
    const signature = c.req.header("stripe-signature");
    if (!signature)
      return c.json({ error: "Missing stripe-signature header" }, 400);
    const rawBody = await c.req.text();
    const verified = await verifyStripeWebhookSignature2(signature, rawBody, c.env.STRIPE_WEBHOOK_SECRET);
    if (!verified)
      return c.json({ error: "Webhook signature verification failed" }, 400);
    try {
      const event = JSON.parse(rawBody);
      switch (event.type) {
        case "checkout.session.completed": {
          const session = event.data.object;
          const sessionUserId = session.metadata?.userId || session.client_reference_id;
          if (sessionUserId) {
            const sessionPlan = parsePaidPlan(session.metadata?.plan);
            const resolvedPlan = sessionPlan || await resolvePlanFromSubscription(c.env, session.subscription);
            await setUserPaidPlan2(db, sessionUserId, resolvedPlan || "unlimited", {
              customerId: session.customer,
              subscriptionId: session.subscription,
              source: `Stripe checkout completed (${resolvedPlan || "unlimited"})`
            });
          }
          break;
        }
        case "invoice.payment_succeeded": {
          const invoice = event.data.object;
          const user = await db.prepare(`
          SELECT id, plan
          FROM users
          WHERE stripe_customer_id = ? OR stripe_subscription_id = ?
          LIMIT 1
        `).bind(invoice.customer ?? null, invoice.subscription ?? null).first();
          if (user) {
            const resolvedPlan = await resolvePlanFromSubscription(c.env, invoice.subscription);
            const fallbackPlan = parsePaidPlan(user.plan) || "unlimited";
            await setUserPaidPlan2(db, user.id, resolvedPlan || fallbackPlan, {
              customerId: invoice.customer,
              subscriptionId: invoice.subscription,
              source: `Stripe invoice payment succeeded (${resolvedPlan || fallbackPlan})`
            });
          }
          break;
        }
        case "customer.subscription.updated":
        case "customer.subscription.deleted": {
          const subscription = event.data.object;
          const user = await db.prepare(`
          SELECT id, plan
          FROM users
          WHERE stripe_subscription_id = ? OR stripe_customer_id = ?
          LIMIT 1
        `).bind(subscription.id, subscription.customer ?? null).first();
          if (user) {
            const status = subscription.status || "";
            const shouldDowngrade = event.type === "customer.subscription.deleted" || ["canceled", "unpaid", "incomplete_expired"].includes(status);
            if (shouldDowngrade) {
              await setUserFreePlan2(db, user.id);
            } else {
              const subscriptionPriceId = subscription.items?.data?.[0]?.price?.id;
              const planFromEvent = getPlanFromPriceId(c.env, subscriptionPriceId) || parsePaidPlan(subscription.metadata?.plan);
              const resolvedPlan = planFromEvent || await resolvePlanFromSubscription(c.env, subscription.id);
              const fallbackPlan = parsePaidPlan(user.plan) || "unlimited";
              await setUserPaidPlan2(db, user.id, resolvedPlan || fallbackPlan, {
                customerId: subscription.customer,
                subscriptionId: subscription.id,
                source: `Stripe subscription ${status || "updated"} (${resolvedPlan || fallbackPlan})`
              });
            }
          }
          break;
        }
        default:
          break;
      }
      return c.json({ received: true });
    } catch (error) {
      console.error("Stripe webhook error:", error);
      return c.json({ error: "Failed to process Stripe webhook", details: error.message }, 500);
    }
  });
  app2.post("/api/credits/purchase", requireAuth2, async (c) => {
    const body = await c.req.json();
    if (!body.plan)
      return c.json({ error: "Missing plan" }, 400);
    return c.json({
      message: "Use /api/stripe/create-checkout for payments",
      checkout_url: "/api/stripe/create-checkout"
    });
  });
}
__name(registerStripeRoutes, "registerStripeRoutes");

// worker/src/index.ts
var app = new Hono2();
app.use("*", async (c, next) => {
  c.header("X-Content-Type-Options", "nosniff");
  c.header("X-Frame-Options", "DENY");
  c.header("X-XSS-Protection", "1; mode=block");
  c.header("Referrer-Policy", "strict-origin-when-cross-origin");
  await next();
});
app.use("*", logger());
app.use("*", poweredBy());
app.use("*", cors({
  origin: [...CORS_ALLOWED_ORIGINS],
  allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  allowHeaders: ["Content-Type", "Authorization", "x-admin-key"],
  credentials: true
}));
var requireAuth = /* @__PURE__ */ __name(async (c, next) => {
  const token = getAuthToken(c);
  if (!token)
    return c.json({ error: "Unauthorized" }, 401);
  const session = await c.env.DB.prepare("SELECT * FROM sessions WHERE id = ?").bind(token).first();
  if (!session)
    return c.json({ error: "Unauthorized" }, 401);
  if (session.expires_at && session.expires_at < nowTs()) {
    return c.json({ error: "Session expired" }, 401);
  }
  c.set("userId", session.user_id);
  await next();
}, "requireAuth");
var requireTrustedOrigin = /* @__PURE__ */ __name(async (c, next) => {
  if (!isTrustedOrigin(c)) {
    return c.json({ error: "Untrusted origin" }, 403);
  }
  await next();
}, "requireTrustedOrigin");
async function isUserAdmin(db, userId) {
  const user = await db.prepare("SELECT is_admin FROM users WHERE id = ?").bind(userId).first();
  return user?.is_admin === 1;
}
__name(isUserAdmin, "isUserAdmin");
var requireAdmin = /* @__PURE__ */ __name(async (c, next) => {
  const env = c.env.ENVIRONMENT ?? "development";
  const key = c.req.header("x-admin-key");
  const adminSecret = c.env.ADMIN_API_KEY?.trim();
  const token = getAuthToken(c);
  if (token) {
    const session = await c.env.DB.prepare("SELECT user_id, expires_at FROM sessions WHERE id = ?").bind(token).first();
    if (session && session.expires_at >= nowTs()) {
      const isAdmin = await isUserAdmin(c.env.DB, session.user_id);
      if (isAdmin) {
        if (!isTrustedOrigin(c)) {
          return c.json({ error: "Untrusted origin" }, 403);
        }
        if (adminSecret && key !== adminSecret) {
          return c.json({ error: "Admin access code required" }, 401);
        }
        c.set("userId", session.user_id);
        await next();
        return;
      }
    }
  }
  if (adminSecret && key === adminSecret) {
    c.set("userId", "api-key-admin");
    await next();
    return;
  }
  if (!adminSecret) {
    return c.json({ error: "Unauthorized - Admin key is not configured" }, 401);
  }
  if (env === "production") {
    return c.json({ error: "Unauthorized - Admin access required" }, 401);
  }
  return c.json({ error: "Unauthorized - Admin access required" }, 401);
}, "requireAdmin");
registerPublicCatalogRoutes(app, {
  ensurePatternWorkbenchSeeded,
  toPatternWorkbenchDto
});
registerAdminSeedAnalyticsRoutes(app, {
  requireAdmin,
  initializeDatabase,
  hashPassword,
  nowTs,
  seedPatternWorkbenchCatalog
});
registerAuthUserRoutes(app, {
  requireTrustedOrigin,
  requireAuth,
  json,
  validatePassword,
  ensureSignupVerificationTable,
  hashPassword,
  nowTs,
  sendEmailViaResend,
  getResendFromAddress,
  verifyPassword,
  generateUniqueReferralCode,
  isReferralCodeUniqueConstraintError,
  logCreditTransaction,
  ensureReferralsTable,
  generateId,
  getLoginRateLimitKey,
  checkLoginRateLimit,
  recordLoginFailure,
  clearLoginRateLimit,
  ensurePasswordResetTokensTable,
  generateSecureToken,
  sha256Hex,
  getRequestOrigin,
  getAuthToken,
  ensureMonthlyCredits,
  isUnlimitedPlan,
  ensureFeatureUsageTable,
  FREE_FEATURE_WINDOW_SECONDS,
  FREE_FEATURE_LIMIT,
  getDistinctFeatureUsageCount,
  hasUsedFeatureInWindow,
  ensurePasswordChangeCodesTable,
  ensureTechniqueMasteryTable,
  deleteCookie
});
registerStripeRoutes(app, {
  requireTrustedOrigin,
  requireAuth,
  json,
  nowTs,
  stripeApiRequest,
  getRequestOrigin,
  setUserPaidPlan,
  setUserFreePlan,
  verifyStripeWebhookSignature
});
registerCourseAnalysisRoutes(app, {
  requireAuth,
  json,
  nowTs,
  ensureMonthlyCredits,
  assertEntitled,
  isUnlimitedPlan,
  chargeCredits,
  insufficientCreditsResponse,
  refundCredits,
  assertFeatureAccess,
  detectPatterns,
  generateQuestionTypes,
  getTopicStaticContent,
  getCrossTopicLinks,
  IBP_CONTENT: ibp_content_default
});
registerMidtermRoutes(app, {
  requireAuth,
  json,
  ensureMonthlyCredits,
  ensureUserMidtermsTable,
  assertEntitled,
  getMidtermFeatureRequirement,
  resolveMidtermCreditCost,
  resolveMidtermQuestionCount,
  nowTs,
  generateId,
  isUnlimitedPlan,
  chargeCredits,
  insufficientCreditsResponse
});
registerPublicMiscRoutes(app, {
  requireAuth,
  ensureMonthlyCredits,
  assertFeatureAccess
});
registerAdminManagementRoutes(app, {
  requireAdmin,
  nowTs,
  sendEmailViaResend,
  getResendFromAddress,
  logCreditTransaction
});
app.get("*", async (c) => {
  const path = c.req.path;
  if (path.startsWith("/api/")) {
    return c.json({ error: "Not Found" }, 404);
  }
  try {
    const assetResponse = await c.env.ASSETS.fetch(c.req.raw);
    if (assetResponse.status === 200) {
      return assetResponse;
    }
    if (assetResponse.status === 404) {
      const indexRequest = new Request(`${new URL(c.req.url).origin}/index.html`);
      const indexResponse = await c.env.ASSETS.fetch(indexRequest);
      if (indexResponse.status === 200) {
        return indexResponse;
      }
    }
    return assetResponse;
  } catch (error) {
    console.error("Static file serving error:", error);
    try {
      const indexRequest = new Request(`${new URL(c.req.url).origin}/index.html`);
      const indexResponse = await c.env.ASSETS.fetch(indexRequest);
      if (indexResponse.status === 200) {
        return indexResponse;
      }
    } catch {
    }
    return c.json({ error: "Not Found" }, 404);
  }
});
app.onError((err, c) => {
  console.error("Application error:", err);
  return c.json({ error: "Internal Server Error" }, 500);
});
var src_default = app;

// worker/node_modules/wrangler/templates/middleware/middleware-ensure-req-body-drained.ts
var drainBody = /* @__PURE__ */ __name(async (request, env, _ctx, middlewareCtx) => {
  try {
    return await middlewareCtx.next(request, env);
  } finally {
    try {
      if (request.body !== null && !request.bodyUsed) {
        const reader = request.body.getReader();
        while (!(await reader.read()).done) {
        }
      }
    } catch (e) {
      console.error("Failed to drain the unused request body.", e);
    }
  }
}, "drainBody");
var middleware_ensure_req_body_drained_default = drainBody;

// worker/node_modules/wrangler/templates/middleware/middleware-miniflare3-json-error.ts
function reduceError(e) {
  return {
    name: e?.name,
    message: e?.message ?? String(e),
    stack: e?.stack,
    cause: e?.cause === void 0 ? void 0 : reduceError(e.cause)
  };
}
__name(reduceError, "reduceError");
var jsonError = /* @__PURE__ */ __name(async (request, env, _ctx, middlewareCtx) => {
  try {
    return await middlewareCtx.next(request, env);
  } catch (e) {
    const error = reduceError(e);
    return Response.json(error, {
      status: 500,
      headers: { "MF-Experimental-Error-Stack": "true" }
    });
  }
}, "jsonError");
var middleware_miniflare3_json_error_default = jsonError;

// .wrangler/tmp/bundle-9qLhq5/middleware-insertion-facade.js
var __INTERNAL_WRANGLER_MIDDLEWARE__ = [
  middleware_ensure_req_body_drained_default,
  middleware_miniflare3_json_error_default
];
var middleware_insertion_facade_default = src_default;

// worker/node_modules/wrangler/templates/middleware/common.ts
var __facade_middleware__ = [];
function __facade_register__(...args) {
  __facade_middleware__.push(...args.flat());
}
__name(__facade_register__, "__facade_register__");
function __facade_invokeChain__(request, env, ctx, dispatch, middlewareChain) {
  const [head, ...tail] = middlewareChain;
  const middlewareCtx = {
    dispatch,
    next(newRequest, newEnv) {
      return __facade_invokeChain__(newRequest, newEnv, ctx, dispatch, tail);
    }
  };
  return head(request, env, ctx, middlewareCtx);
}
__name(__facade_invokeChain__, "__facade_invokeChain__");
function __facade_invoke__(request, env, ctx, dispatch, finalMiddleware) {
  return __facade_invokeChain__(request, env, ctx, dispatch, [
    ...__facade_middleware__,
    finalMiddleware
  ]);
}
__name(__facade_invoke__, "__facade_invoke__");

// .wrangler/tmp/bundle-9qLhq5/middleware-loader.entry.ts
var __Facade_ScheduledController__ = class {
  constructor(scheduledTime, cron, noRetry) {
    this.scheduledTime = scheduledTime;
    this.cron = cron;
    this.#noRetry = noRetry;
  }
  #noRetry;
  noRetry() {
    if (!(this instanceof __Facade_ScheduledController__)) {
      throw new TypeError("Illegal invocation");
    }
    this.#noRetry();
  }
};
__name(__Facade_ScheduledController__, "__Facade_ScheduledController__");
function wrapExportedHandler(worker) {
  if (__INTERNAL_WRANGLER_MIDDLEWARE__ === void 0 || __INTERNAL_WRANGLER_MIDDLEWARE__.length === 0) {
    return worker;
  }
  for (const middleware of __INTERNAL_WRANGLER_MIDDLEWARE__) {
    __facade_register__(middleware);
  }
  const fetchDispatcher = /* @__PURE__ */ __name(function(request, env, ctx) {
    if (worker.fetch === void 0) {
      throw new Error("Handler does not export a fetch() function.");
    }
    return worker.fetch(request, env, ctx);
  }, "fetchDispatcher");
  return {
    ...worker,
    fetch(request, env, ctx) {
      const dispatcher = /* @__PURE__ */ __name(function(type, init) {
        if (type === "scheduled" && worker.scheduled !== void 0) {
          const controller = new __Facade_ScheduledController__(
            Date.now(),
            init.cron ?? "",
            () => {
            }
          );
          return worker.scheduled(controller, env, ctx);
        }
      }, "dispatcher");
      return __facade_invoke__(request, env, ctx, dispatcher, fetchDispatcher);
    }
  };
}
__name(wrapExportedHandler, "wrapExportedHandler");
function wrapWorkerEntrypoint(klass) {
  if (__INTERNAL_WRANGLER_MIDDLEWARE__ === void 0 || __INTERNAL_WRANGLER_MIDDLEWARE__.length === 0) {
    return klass;
  }
  for (const middleware of __INTERNAL_WRANGLER_MIDDLEWARE__) {
    __facade_register__(middleware);
  }
  return class extends klass {
    #fetchDispatcher = (request, env, ctx) => {
      this.env = env;
      this.ctx = ctx;
      if (super.fetch === void 0) {
        throw new Error("Entrypoint class does not define a fetch() function.");
      }
      return super.fetch(request);
    };
    #dispatcher = (type, init) => {
      if (type === "scheduled" && super.scheduled !== void 0) {
        const controller = new __Facade_ScheduledController__(
          Date.now(),
          init.cron ?? "",
          () => {
          }
        );
        return super.scheduled(controller);
      }
    };
    fetch(request) {
      return __facade_invoke__(
        request,
        this.env,
        this.ctx,
        this.#dispatcher,
        this.#fetchDispatcher
      );
    }
  };
}
__name(wrapWorkerEntrypoint, "wrapWorkerEntrypoint");
var WRAPPED_ENTRY;
if (typeof middleware_insertion_facade_default === "object") {
  WRAPPED_ENTRY = wrapExportedHandler(middleware_insertion_facade_default);
} else if (typeof middleware_insertion_facade_default === "function") {
  WRAPPED_ENTRY = wrapWorkerEntrypoint(middleware_insertion_facade_default);
}
var middleware_loader_entry_default = WRAPPED_ENTRY;
export {
  __INTERNAL_WRANGLER_MIDDLEWARE__,
  middleware_loader_entry_default as default
};
//# sourceMappingURL=index.js.map
