var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// .wrangler/tmp/bundle-e5SCRp/strip-cf-connecting-ip-header.js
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
    "source_meta": {
      "from_db_patterns": true,
      "from_db_batch2": false,
      "from_frontend_legacy": true,
      "duah_mapped": true,
      "conflicts": [
        "db:canonical_form_latex"
      ]
    },
    "tutor": {
      "pattern_id": "pattern_de_hidden_linear",
      "duah_source": {
        "lecture": "Lecture 09",
        "section": "First-Order Linear Differential Equations",
        "notes": "Put in standard linear form y' + P(x)y = Q(x), then integrating factor."
      },
      "exam_cues": [
        "y' has a coefficient not equal to 1",
        "Equation is not in standard linear form"
      ],
      "decision_steps": [
        {
          "id": "standard_form",
          "prompt": "What must be done before integrating factor?",
          "examCue": "Leading coefficient multiplies y'.",
          "duahAnchor": "L9 Step 1: write equation in standard first-order linear form.",
          "options": [
            {
              "id": "a",
              "text": "Divide through by coefficient of y' to get y' + P(x)y = Q(x)",
              "isCorrect": true,
              "whyCorrect": "Integrating factor formula assumes standard form.",
              "whyWrong": ""
            },
            {
              "id": "b",
              "text": "Separate variables immediately",
              "isCorrect": false,
              "whyCorrect": "",
              "whyWrong": "Not all linear equations are separable in original form."
            },
            {
              "id": "c",
              "text": "Differentiate both sides",
              "isCorrect": false,
              "whyCorrect": "",
              "whyWrong": "This increases order and is not the taught path."
            }
          ]
        },
        {
          "id": "integrating_factor",
          "prompt": "How is the integrating factor defined?",
          "examCue": "You have identified P(x).",
          "duahAnchor": "L9: I(x) = e^(integral P(x) dx).",
          "options": [
            {
              "id": "a",
              "text": "I(x) = exp(integral P(x) dx)",
              "isCorrect": true,
              "whyCorrect": "This is the canonical integrating-factor formula.",
              "whyWrong": ""
            },
            {
              "id": "b",
              "text": "I(x) = integral Q(x) dx",
              "isCorrect": false,
              "whyCorrect": "",
              "whyWrong": "Integrating factor depends on P(x), not Q(x)."
            },
            {
              "id": "c",
              "text": "I(x) = P(x) * Q(x)",
              "isCorrect": false,
              "whyCorrect": "",
              "whyWrong": "No such product rule exists for this method."
            }
          ]
        },
        {
          "id": "product_derivative",
          "prompt": "After multiplying by I(x), what structure should appear?",
          "examCue": "Left-hand side combines y and y' terms.",
          "duahAnchor": "L9 product-rule conversion to exact derivative.",
          "options": [
            {
              "id": "a",
              "text": "d/dx[I(x)y] equals transformed right-hand side",
              "isCorrect": true,
              "whyCorrect": "That exact derivative is the point of integrating factor.",
              "whyWrong": ""
            },
            {
              "id": "b",
              "text": "d/dx[y/I(x)]",
              "isCorrect": false,
              "whyCorrect": "",
              "whyWrong": "This is not the standard transformed derivative."
            },
            {
              "id": "c",
              "text": "Second derivative y'' appears",
              "isCorrect": false,
              "whyCorrect": "",
              "whyWrong": "Method should keep equation first order."
            }
          ]
        }
      ],
      "common_mistakes": [
        "Forgetting to put equation in standard form first",
        "Using Q(x) instead of P(x) in integrating factor",
        "Not recognizing product derivative after multiplying"
      ],
      "fast_checks": [
        "Standard form first",
        "I(x) always built from P(x)"
      ]
    }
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
    "related_techniques": [
      "separable_de",
      "factoring_by_grouping"
    ],
    "source_meta": {
      "from_db_patterns": false,
      "from_db_batch2": true,
      "from_frontend_legacy": true,
      "duah_mapped": true,
      "conflicts": [
        "batch2:canonical_form_latex"
      ]
    },
    "tutor": {
      "pattern_id": "pattern_de_separable_grouping",
      "duah_source": {
        "lecture": "Lecture 08",
        "section": "Directly Integrable and Separable Differential Equations",
        "notes": "Look for hidden separability via algebraic grouping and common-factor extraction before solving."
      },
      "exam_cues": [
        "RHS has four mixed terms in x and y",
        "Terms can be grouped to expose a common x-binomial"
      ],
      "decision_steps": [
        {
          "id": "group_terms",
          "prompt": "What first move reveals hidden structure?",
          "examCue": "Equation appears non-separable at first glance.",
          "duahAnchor": "L8 pattern recognition: regroup before deciding method.",
          "options": [
            {
              "id": "a",
              "text": "Group y-dependent terms together and constant/algebraic terms together",
              "isCorrect": true,
              "whyCorrect": "Grouping exposes latent common factors.",
              "whyWrong": ""
            },
            {
              "id": "b",
              "text": "Convert to linear DE immediately",
              "isCorrect": false,
              "whyCorrect": "",
              "whyWrong": "This form is usually solved by revealing separability first."
            },
            {
              "id": "c",
              "text": "Differentiate again to simplify",
              "isCorrect": false,
              "whyCorrect": "",
              "whyWrong": "Raising order is unnecessary and error-prone."
            }
          ]
        },
        {
          "id": "common_binomial",
          "prompt": "After grouping, what algebraic signal confirms the pattern?",
          "examCue": "Both grouped chunks contain the same x-expression.",
          "duahAnchor": "L8: extract shared binomial to factor product form.",
          "options": [
            {
              "id": "a",
              "text": "A shared factor like (x+a) appears in both grouped parts",
              "isCorrect": true,
              "whyCorrect": "This is the key to rewriting as product of x-part and y-part.",
              "whyWrong": ""
            },
            {
              "id": "b",
              "text": "Only y can be factored",
              "isCorrect": false,
              "whyCorrect": "",
              "whyWrong": "You need cross-group common structure, not just local factoring."
            },
            {
              "id": "c",
              "text": "No factoring is needed",
              "isCorrect": false,
              "whyCorrect": "",
              "whyWrong": "Skipping factoring misses the separable form entirely."
            }
          ]
        },
        {
          "id": "separate_integrate",
          "prompt": "Once rewritten as (y^2+b)(x+a), what is the next valid step?",
          "examCue": "Product structure in x and y is explicit.",
          "duahAnchor": "L8 separable DE workflow.",
          "options": [
            {
              "id": "a",
              "text": "Separate variables and integrate both sides",
              "isCorrect": true,
              "whyCorrect": "That is the canonical solution path for separable equations.",
              "whyWrong": ""
            },
            {
              "id": "b",
              "text": "Apply integrating factor",
              "isCorrect": false,
              "whyCorrect": "",
              "whyWrong": "Integrating factor is for linear first-order form, not required here."
            },
            {
              "id": "c",
              "text": "Use power series",
              "isCorrect": false,
              "whyCorrect": "",
              "whyWrong": "Series methods are not the intended path for this exam pattern."
            }
          ]
        }
      ],
      "common_mistakes": [
        "Misclassifying as non-separable too early",
        "Failing to extract shared binomial factor",
        "Switching methods before algebraic simplification"
      ],
      "fast_checks": [
        "Try grouping before method selection",
        "If product x-part * y-part appears, separate variables"
      ]
    }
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
    "related_techniques": [
      "integration_by_parts",
      "trig_identities",
      "power_reduction"
    ],
    "source_meta": {
      "from_db_patterns": false,
      "from_db_batch2": true,
      "from_frontend_legacy": true,
      "duah_mapped": true,
      "conflicts": [
        "batch2:canonical_form_latex"
      ]
    },
    "tutor": {
      "pattern_id": "pattern_ibp_half_angle",
      "duah_source": {
        "lecture": "Lecture 03 + Lecture 01",
        "section": "Trig Identities + Integration by Parts",
        "notes": "For x*sin^2(ax) or x*cos^2(ax), reduce trig power with identity first, then run IBP on the oscillatory term."
      },
      "exam_cues": [
        "x multiplied by an even trig power (sin^2 or cos^2)",
        "Expression becomes split into polynomial and oscillatory pieces after identity"
      ],
      "decision_steps": [
        {
          "id": "identity_first",
          "prompt": "What should happen before IBP when you see x*sin^2(ax)?",
          "examCue": "Even trig power is present.",
          "duahAnchor": "L3 trig reduction precedes calculus machinery.",
          "options": [
            {
              "id": "a",
              "text": "Apply half-angle identity to remove squared trig power",
              "isCorrect": true,
              "whyCorrect": "This creates solvable component integrals and avoids messy IBP setup.",
              "whyWrong": ""
            },
            {
              "id": "b",
              "text": "Run IBP directly on x*sin^2(ax)",
              "isCorrect": false,
              "whyCorrect": "",
              "whyWrong": "Direct IBP on squared trig usually creates avoidable complexity."
            },
            {
              "id": "c",
              "text": "Use trig substitution",
              "isCorrect": false,
              "whyCorrect": "",
              "whyWrong": "This is a trig-identity reduction pattern, not trig-substitution."
            }
          ]
        },
        {
          "id": "split_integrals",
          "prompt": "After identity conversion, what structure should you expect?",
          "examCue": "sin^2(ax) rewritten via double-angle.",
          "duahAnchor": "L3-L1 workflow: decompose first, then choose method per part.",
          "options": [
            {
              "id": "a",
              "text": "A direct polynomial integral plus one oscillatory integral needing IBP",
              "isCorrect": true,
              "whyCorrect": "This is the efficient two-part solve path.",
              "whyWrong": ""
            },
            {
              "id": "b",
              "text": "One single integral solved by one substitution",
              "isCorrect": false,
              "whyCorrect": "",
              "whyWrong": "The decomposition intentionally creates two different method tracks."
            },
            {
              "id": "c",
              "text": "A partial fractions decomposition",
              "isCorrect": false,
              "whyCorrect": "",
              "whyWrong": "Not a rational-function pattern."
            }
          ]
        },
        {
          "id": "ibp_setup",
          "prompt": "For the oscillatory part x*cos(2ax), what IBP setup is standard?",
          "examCue": "Linear polynomial times trig function.",
          "duahAnchor": "L1 LIATE: polynomial as u, trig term as dv in this product type.",
          "options": [
            {
              "id": "a",
              "text": "Choose u=x and dv=cos(2ax)dx",
              "isCorrect": true,
              "whyCorrect": "Differentiating x simplifies while trig integrates cleanly.",
              "whyWrong": ""
            },
            {
              "id": "b",
              "text": "Choose u=cos(2ax) and dv=x dx",
              "isCorrect": false,
              "whyCorrect": "",
              "whyWrong": "This increases complexity and is opposite of the preferred setup."
            },
            {
              "id": "c",
              "text": "No IBP needed after split",
              "isCorrect": false,
              "whyCorrect": "",
              "whyWrong": "The oscillatory x*trig term still requires IBP."
            }
          ]
        }
      ],
      "common_mistakes": [
        "Skipping half-angle identity",
        "Using IBP before reducing trig power",
        "Choosing unstable u/dv assignment for x*trig products"
      ],
      "fast_checks": [
        "Even trig power -> identity first",
        "For x*trig after split, use u=x"
      ]
    }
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
    "source_meta": {
      "from_db_patterns": true,
      "from_db_batch2": false,
      "from_frontend_legacy": true,
      "duah_mapped": true,
      "conflicts": [
        "db:canonical_form_latex",
        "db:identification_signal"
      ]
    },
    "tutor": {
      "pattern_id": "pattern_ibp_presub",
      "duah_source": {
        "lecture": "Lecture 01 + Lecture 02",
        "section": "IBP (Vol 2 Sec 3.1)",
        "notes": "Choose u/dv using LIATE, but perform simplification substitutions first when structure demands it."
      },
      "exam_cues": [
        "Transcendental expression contains sqrt(x)",
        "A visible 1/sqrt(x) factor can cancel under substitution"
      ],
      "decision_steps": [
        {
          "id": "pre_sub_detect",
          "prompt": "What is the first move before selecting u and dv?",
          "examCue": "The integrand has sqrt(x) inside exponent or trig and a 1/sqrt(x) factor.",
          "duahAnchor": "L2 strategy: simplify/transform to an easier integral before applying IBP.",
          "options": [
            {
              "id": "a",
              "text": "Set w = sqrt(x) first",
              "isCorrect": true,
              "whyCorrect": "This removes the radical structure and converts to a standard form.",
              "whyWrong": ""
            },
            {
              "id": "b",
              "text": "Apply LIATE immediately with u = trig part",
              "isCorrect": false,
              "whyCorrect": "",
              "whyWrong": "Choosing u/dv before simplifying can make v hard to integrate."
            },
            {
              "id": "c",
              "text": "Expand the exponential as a series",
              "isCorrect": false,
              "whyCorrect": "",
              "whyWrong": "Series expansion is unnecessary and not the taught method here."
            }
          ]
        },
        {
          "id": "ibp_classify",
          "prompt": "After substitution, what pattern is most likely?",
          "examCue": "You now see e^(aw) times sin(bw) or cos(bw).",
          "duahAnchor": "L2 repeated IBP and cyclic structure handling.",
          "options": [
            {
              "id": "a",
              "text": "Cyclic IBP requiring two rounds then solve for I",
              "isCorrect": true,
              "whyCorrect": "This product typically returns to the original integral after two IBPs.",
              "whyWrong": ""
            },
            {
              "id": "b",
              "text": "Direct u-sub only",
              "isCorrect": false,
              "whyCorrect": "",
              "whyWrong": "No single substitution completes this integral."
            },
            {
              "id": "c",
              "text": "Partial fractions",
              "isCorrect": false,
              "whyCorrect": "",
              "whyWrong": "This is not a rational-function decomposition case."
            }
          ]
        },
        {
          "id": "finish_step",
          "prompt": "What closes the solution correctly?",
          "examCue": "Original integral reappears after algebra.",
          "duahAnchor": "L2: isolate original integral when cyclic repetition occurs.",
          "options": [
            {
              "id": "a",
              "text": "Collect I terms and isolate I explicitly",
              "isCorrect": true,
              "whyCorrect": "Cyclic IBP requires algebraic isolation of the original integral.",
              "whyWrong": ""
            },
            {
              "id": "b",
              "text": "Stop after second IBP",
              "isCorrect": false,
              "whyCorrect": "",
              "whyWrong": "Stopping early leaves an unsolved occurrence of I."
            },
            {
              "id": "c",
              "text": "Differentiate both sides to check only",
              "isCorrect": false,
              "whyCorrect": "",
              "whyWrong": "Checking is useful, but not a completion method."
            }
          ]
        }
      ],
      "common_mistakes": [
        "Applying LIATE before simplifying the radical structure",
        "Failing to isolate the original integral in cyclic cases"
      ],
      "fast_checks": [
        "If substitution removes sqrt(x), do it first",
        "If I reappears, solve algebraically for I"
      ]
    }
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
    "source_meta": {
      "from_db_patterns": true,
      "from_db_batch2": false,
      "from_frontend_legacy": true,
      "duah_mapped": true,
      "conflicts": [
        "db:canonical_form_latex",
        "db:identification_signal"
      ]
    },
    "tutor": {
      "pattern_id": "pattern_improper_comparison",
      "duah_source": {
        "lecture": "Lecture 07 + Lecture 03",
        "section": "Improper Integrals + Trig Bounds",
        "notes": "For improper integrals with bounded trig terms, use 0<=sin^2(x),cos^2(x)<=1 to compare against a p-integral."
      },
      "exam_cues": [
        "Improper integral from 1 to infinity",
        "Numerator includes sin^2(x) or cos^2(x) mixed with algebraic terms"
      ],
      "decision_steps": [
        {
          "id": "bounds_first",
          "prompt": "What inequality should be written first for the trig term?",
          "examCue": "You see sin^2(x) or cos^2(x) in the numerator.",
          "duahAnchor": "L7 convergence via comparison begins with a valid bound.",
          "options": [
            {
              "id": "a",
              "text": "Use 0 <= sin^2(x) <= 1 (or 0 <= cos^2(x) <= 1)",
              "isCorrect": true,
              "whyCorrect": "This creates a clean upper bound usable in comparison.",
              "whyWrong": ""
            },
            {
              "id": "b",
              "text": "Use -1 <= sin^2(x) <= 1",
              "isCorrect": false,
              "whyCorrect": "",
              "whyWrong": "sin^2(x) is never negative, so this is loose and unnecessary."
            },
            {
              "id": "c",
              "text": "Use sin^2(x) <= x",
              "isCorrect": false,
              "whyCorrect": "",
              "whyWrong": "This is not the standard bounded-trig comparison used in this pattern."
            }
          ]
        },
        {
          "id": "comparison_build",
          "prompt": "After applying bounds, what should the integrand be compared to?",
          "examCue": "Numerator becomes bounded by a constant.",
          "duahAnchor": "L7: reduce to a known benchmark integral whenever possible.",
          "options": [
            {
              "id": "a",
              "text": "A constant multiple of 1/x^p",
              "isCorrect": true,
              "whyCorrect": "p-integrals give immediate convergence/divergence criteria.",
              "whyWrong": ""
            },
            {
              "id": "b",
              "text": "A trig substitution template",
              "isCorrect": false,
              "whyCorrect": "",
              "whyWrong": "This is a convergence test problem, not a trig-sub antiderivative problem."
            },
            {
              "id": "c",
              "text": "Integration by parts directly",
              "isCorrect": false,
              "whyCorrect": "",
              "whyWrong": "IBP is not the efficient or expected first method here."
            }
          ]
        },
        {
          "id": "p_test_decision",
          "prompt": "What final rule decides convergence for the comparison target?",
          "examCue": "Your comparison target is 1/x^p on [1, infinity).",
          "duahAnchor": "L7 p-integral criterion.",
          "options": [
            {
              "id": "a",
              "text": "Converges when p > 1, diverges when p <= 1",
              "isCorrect": true,
              "whyCorrect": "This is the standard p-integral result.",
              "whyWrong": ""
            },
            {
              "id": "b",
              "text": "Converges for all p > 0",
              "isCorrect": false,
              "whyCorrect": "",
              "whyWrong": "p <= 1 diverges on [1, infinity)."
            },
            {
              "id": "c",
              "text": "Need l'Hopital to decide every case",
              "isCorrect": false,
              "whyCorrect": "",
              "whyWrong": "The p-integral test is sufficient once comparison is valid."
            }
          ]
        }
      ],
      "common_mistakes": [
        "Skipping the trig bound statement",
        "Comparing with an incorrect benchmark integral",
        "Misremembering the p-integral threshold"
      ],
      "fast_checks": [
        "Write bounded-trig inequality first",
        "Reduce to constant/x^p and apply p>1 rule"
      ]
    }
  },
  {
    "id": "pattern_improper_log_power",
    "name": "The 'Log-Power' Improper Integral",
    "description": "A specific convergence test combining Improper Integrals, IBP, and L'Hopital's Rule.",
    "canonical_form_latex": "\\int_1^{\\infty} \\frac{\\ln(x)}{x^p} \\, dx \\quad \\text{(where } p > 1 \\text{)}",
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
    "source_meta": {
      "from_db_patterns": true,
      "from_db_batch2": false,
      "from_frontend_legacy": true,
      "duah_mapped": true,
      "conflicts": [
        "db:canonical_form_latex",
        "db:identification_signal"
      ]
    },
    "tutor": {
      "pattern_id": "pattern_improper_log_power",
      "duah_source": {
        "lecture": "Lecture 07 + Lecture 01",
        "section": "Improper Integrals + IBP",
        "notes": "Define as a limit first, then use IBP with LIATE preference for logarithms."
      },
      "exam_cues": [
        "Upper bound is infinity",
        "ln(x) appears with power in denominator"
      ],
      "decision_steps": [
        {
          "id": "limit_setup",
          "prompt": "What is the first required rewrite?",
          "examCue": "Integral has infinite interval.",
          "duahAnchor": "L7 definitions: improper integral over infinite interval must be a limit.",
          "options": [
            {
              "id": "a",
              "text": "Rewrite as lim(t->infinity) integral from 1 to t",
              "isCorrect": true,
              "whyCorrect": "Improper integrals must be evaluated by limit definitions.",
              "whyWrong": ""
            },
            {
              "id": "b",
              "text": "Compute antiderivative and plug infinity directly",
              "isCorrect": false,
              "whyCorrect": "",
              "whyWrong": "Direct substitution at infinity is invalid without a limit."
            },
            {
              "id": "c",
              "text": "Use comparison test immediately",
              "isCorrect": false,
              "whyCorrect": "",
              "whyWrong": "Comparison may help for convergence, but this pattern is solved directly."
            }
          ]
        },
        {
          "id": "ibp_choice",
          "prompt": "Which IBP choice follows Duah LIATE guidance?",
          "examCue": "Integrand includes ln(x).",
          "duahAnchor": "L1 LIATE places logarithmic functions first for u.",
          "options": [
            {
              "id": "a",
              "text": "u = ln(x), dv = x^(-p) dx",
              "isCorrect": true,
              "whyCorrect": "This differentiates ln(x) to 1/x and simplifies the integral.",
              "whyWrong": ""
            },
            {
              "id": "b",
              "text": "u = x^(-p), dv = ln(x) dx",
              "isCorrect": false,
              "whyCorrect": "",
              "whyWrong": "Integrating ln(x) as dv creates a harder expression."
            },
            {
              "id": "c",
              "text": "u = 1/x, dv = x^(1-p) dx",
              "isCorrect": false,
              "whyCorrect": "",
              "whyWrong": "This is not the structured IBP setup taught for this form."
            }
          ]
        },
        {
          "id": "limit_finish",
          "prompt": "How do you finish the boundary term with ln(t)/t^(p-1)?",
          "examCue": "You have an indeterminate infinity/infinity-type ratio.",
          "duahAnchor": "L7: use l'Hopital where appropriate on limit terms.",
          "options": [
            {
              "id": "a",
              "text": "Apply l'Hopital to show it tends to 0 for p>1",
              "isCorrect": true,
              "whyCorrect": "This proves the boundary contribution vanishes.",
              "whyWrong": ""
            },
            {
              "id": "b",
              "text": "Assume it is 0 without proof",
              "isCorrect": false,
              "whyCorrect": "",
              "whyWrong": "The convergence argument requires explicit limit evaluation."
            },
            {
              "id": "c",
              "text": "Use trig substitution",
              "isCorrect": false,
              "whyCorrect": "",
              "whyWrong": "Not relevant to logarithmic improper limits."
            }
          ]
        }
      ],
      "common_mistakes": [
        "Skipping limit definition for improper integral",
        "Wrong LIATE choice for u",
        "Dropping boundary limit justification"
      ],
      "fast_checks": [
        "Always write the limit first",
        "ln(x) should usually be u in IBP"
      ]
    }
  },
  {
    "id": "pattern_improper_stealth",
    "name": "The 'Stealth' Improper Integral",
    "description": "A definite integral with finite bounds where one bound (or a middle point) causes division by zero.",
    "canonical_form_latex": "\\int_a^b \\frac{1}{(x-c)^p} \\, dx \\quad \\text{(where } a \\le c \\le b \\text{)}",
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
    "source_meta": {
      "from_db_patterns": true,
      "from_db_batch2": false,
      "from_frontend_legacy": true,
      "duah_mapped": true,
      "conflicts": [
        "db:canonical_form_latex"
      ]
    },
    "tutor": {
      "pattern_id": "pattern_improper_stealth",
      "duah_source": {
        "lecture": "Lecture 07",
        "section": "Improper Integrals",
        "notes": "Finite bounds can still be improper if integrand is undefined or infinite at boundary/interior point."
      },
      "exam_cues": [
        "Bounds are finite",
        "Denominator becomes zero at endpoint or interior point"
      ],
      "decision_steps": [
        {
          "id": "domain_check",
          "prompt": "What reveals this is improper despite finite bounds?",
          "examCue": "Function is undefined at c in [a,b].",
          "duahAnchor": "L7: FTC fails when function is not defined / has infinite discontinuity.",
          "options": [
            {
              "id": "a",
              "text": "Check denominator/definition at all critical points in interval",
              "isCorrect": true,
              "whyCorrect": "Improper status comes from discontinuity, not only infinite interval.",
              "whyWrong": ""
            },
            {
              "id": "b",
              "text": "Assume finite interval means proper integral",
              "isCorrect": false,
              "whyCorrect": "",
              "whyWrong": "Finite intervals can still contain infinite discontinuities."
            },
            {
              "id": "c",
              "text": "Only check endpoints",
              "isCorrect": false,
              "whyCorrect": "",
              "whyWrong": "Interior singularities also make the integral improper."
            }
          ]
        },
        {
          "id": "split_rule",
          "prompt": "What is the required setup when singularity c lies inside [a,b]?",
          "examCue": "c is interior point of discontinuity.",
          "duahAnchor": "L7: split integral into two limits at c.",
          "options": [
            {
              "id": "a",
              "text": "Split into [a,c) and (c,b] and evaluate both limits",
              "isCorrect": true,
              "whyCorrect": "Convergence requires both one-sided improper integrals.",
              "whyWrong": ""
            },
            {
              "id": "b",
              "text": "Use one two-sided limit only",
              "isCorrect": false,
              "whyCorrect": "",
              "whyWrong": "One-sided behaviors can differ; both must be checked."
            },
            {
              "id": "c",
              "text": "Principal value is enough",
              "isCorrect": false,
              "whyCorrect": "",
              "whyWrong": "Course method is standard convergence definition, not principal value."
            }
          ]
        },
        {
          "id": "convergence_decision",
          "prompt": "When is the original integral convergent?",
          "examCue": "You computed both one-sided limits.",
          "duahAnchor": "L7 convergence criterion for split improper integrals.",
          "options": [
            {
              "id": "a",
              "text": "Only if both one-sided improper integrals converge",
              "isCorrect": true,
              "whyCorrect": "Both pieces must exist as real finite values.",
              "whyWrong": ""
            },
            {
              "id": "b",
              "text": "If at least one side converges",
              "isCorrect": false,
              "whyCorrect": "",
              "whyWrong": "Any divergent side makes the full integral divergent."
            },
            {
              "id": "c",
              "text": "If antiderivative exists symbolically",
              "isCorrect": false,
              "whyCorrect": "",
              "whyWrong": "Symbolic antiderivative does not bypass improper limit criteria."
            }
          ]
        }
      ],
      "common_mistakes": [
        "Treating finite-bound integrals as automatically proper",
        "Not splitting at interior singularities",
        "Declaring convergence from one side only"
      ],
      "fast_checks": [
        "Check domain on whole interval",
        "Split and test each side"
      ]
    }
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
      "partial_fractions_linear",
      "repeated_roots",
      "irreducible_quadratics",
      "partial_fractions"
    ],
    "source_meta": {
      "from_db_patterns": true,
      "from_db_batch2": false,
      "from_frontend_legacy": true,
      "duah_mapped": true,
      "conflicts": [
        "db:canonical_form_latex"
      ]
    },
    "tutor": {
      "pattern_id": "pattern_pfd_form_only",
      "duah_source": {
        "lecture": "Lecture 05 + Lecture 06",
        "section": "Partial Fraction Decomposition",
        "notes": "Set up decomposition template correctly by factor type and multiplicity."
      },
      "exam_cues": [
        "Rational function with factorized denominator",
        "Prompt asks for setup/form only"
      ],
      "decision_steps": [
        {
          "id": "precheck",
          "prompt": "What check comes before decomposition?",
          "examCue": "Numerator and denominator degrees are visible.",
          "duahAnchor": "L5-L6: classify proper vs improper first.",
          "options": [
            {
              "id": "a",
              "text": "Determine if rational function is proper or improper",
              "isCorrect": true,
              "whyCorrect": "Improper forms need division before PFD.",
              "whyWrong": ""
            },
            {
              "id": "b",
              "text": "Immediately assign constants to all factors",
              "isCorrect": false,
              "whyCorrect": "",
              "whyWrong": "This skips a required classification step."
            },
            {
              "id": "c",
              "text": "Integrate denominator first",
              "isCorrect": false,
              "whyCorrect": "",
              "whyWrong": "PFD is algebraic decomposition, not direct integration."
            }
          ]
        },
        {
          "id": "factor_templates",
          "prompt": "Which template is correct for repeated linear and irreducible quadratic factors?",
          "examCue": "Denominator contains (x-a)^n and (x^2+bx+c)^m.",
          "duahAnchor": "L5: linear factors use constants; irreducible quadratics use linear numerators.",
          "options": [
            {
              "id": "a",
              "text": "Use A/(x-a)^k sequence and (Bx+C)/(x^2+bx+c)^j sequence",
              "isCorrect": true,
              "whyCorrect": "Matches Duah setup by factor type and multiplicity.",
              "whyWrong": ""
            },
            {
              "id": "b",
              "text": "Use only constants over every quadratic factor",
              "isCorrect": false,
              "whyCorrect": "",
              "whyWrong": "Quadratic irreducible factors require linear numerators."
            },
            {
              "id": "c",
              "text": "Use one term per factor regardless of repetition",
              "isCorrect": false,
              "whyCorrect": "",
              "whyWrong": "Repeated factors require a full power ladder."
            }
          ]
        },
        {
          "id": "form_only_finish",
          "prompt": "If asked for form only, what is the correct endpoint?",
          "examCue": "Question explicitly says not to solve constants.",
          "duahAnchor": "L5-L6 assessment style: set correct decomposition form.",
          "options": [
            {
              "id": "a",
              "text": "Stop after writing the full decomposition template",
              "isCorrect": true,
              "whyCorrect": "You satisfy the requested output without unnecessary algebra.",
              "whyWrong": ""
            },
            {
              "id": "b",
              "text": "Solve all constants anyway",
              "isCorrect": false,
              "whyCorrect": "",
              "whyWrong": "This wastes time and ignores instruction scope."
            },
            {
              "id": "c",
              "text": "Convert to decimal approximation",
              "isCorrect": false,
              "whyCorrect": "",
              "whyWrong": "Not part of PFD setup tasks."
            }
          ]
        }
      ],
      "common_mistakes": [
        "Not checking proper vs improper first",
        "Wrong numerator type above irreducible quadratics",
        "Omitting repeated-factor ladders"
      ],
      "fast_checks": [
        "Linear factor -> constant numerator",
        "Irreducible quadratic -> linear numerator"
      ]
    }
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
    "source_meta": {
      "from_db_patterns": true,
      "from_db_batch2": false,
      "from_frontend_legacy": true,
      "duah_mapped": true,
      "conflicts": [
        "db:canonical_form_latex",
        "db:identification_signal"
      ]
    },
    "tutor": {
      "pattern_id": "pattern_trig_reduction",
      "duah_source": {
        "lecture": "Lecture 03",
        "section": "Trigonometric Integrals (Vol 2 Sec 3.2)",
        "notes": "Use odd/even power strategies and identity conversions before integration."
      },
      "exam_cues": [
        "Power of tan/sec appears",
        "Need identity conversion before direct integration"
      ],
      "decision_steps": [
        {
          "id": "power_case",
          "prompt": "For tan^4(x), which strategy case applies first?",
          "examCue": "Even power of tangent.",
          "duahAnchor": "L3 even-power strategy: convert using identities.",
          "options": [
            {
              "id": "a",
              "text": "Peel tan^2 and convert tan^2 = sec^2 - 1",
              "isCorrect": true,
              "whyCorrect": "This turns integrand into terms manageable by substitution and repetition.",
              "whyWrong": ""
            },
            {
              "id": "b",
              "text": "Apply half-angle to tan directly",
              "isCorrect": false,
              "whyCorrect": "",
              "whyWrong": "Half-angle is not the primary taught path for pure tan powers."
            },
            {
              "id": "c",
              "text": "Use integration by parts first",
              "isCorrect": false,
              "whyCorrect": "",
              "whyWrong": "Identity reduction is the intended first step."
            }
          ]
        },
        {
          "id": "sub_choice",
          "prompt": "After conversion, what substitution typically appears?",
          "examCue": "You now have tan terms with sec^2 factor.",
          "duahAnchor": "L3: u-sub with u = tan(x) when sec^2(x)dx appears.",
          "options": [
            {
              "id": "a",
              "text": "u = tan(x)",
              "isCorrect": true,
              "whyCorrect": "du = sec^2(x)dx matches the converted structure.",
              "whyWrong": ""
            },
            {
              "id": "b",
              "text": "u = sec(x)",
              "isCorrect": false,
              "whyCorrect": "",
              "whyWrong": "This is possible in other cases but not the direct match here."
            },
            {
              "id": "c",
              "text": "u = x",
              "isCorrect": false,
              "whyCorrect": "",
              "whyWrong": "No simplification from identity structure."
            }
          ]
        },
        {
          "id": "repeat_cycle",
          "prompt": "If a lower tan power remains, what do you do?",
          "examCue": "Residual tan^2 pattern still visible.",
          "duahAnchor": "L3 strategy repeats until basic antiderivative forms appear.",
          "options": [
            {
              "id": "a",
              "text": "Repeat identity reduction on remaining tan^2 term",
              "isCorrect": true,
              "whyCorrect": "Reduction is iterative for higher powers.",
              "whyWrong": ""
            },
            {
              "id": "b",
              "text": "Stop and leave integral unsimplified",
              "isCorrect": false,
              "whyCorrect": "",
              "whyWrong": "Incomplete solution under exam standards."
            },
            {
              "id": "c",
              "text": "Switch to partial fractions",
              "isCorrect": false,
              "whyCorrect": "",
              "whyWrong": "Not a rational decomposition problem in x."
            }
          ]
        }
      ],
      "common_mistakes": [
        "Not classifying odd/even trig-power case first",
        "Missing the identity conversion before substitution"
      ],
      "fast_checks": [
        "Even tan powers: convert with tan^2 = sec^2 - 1",
        "Look for sec^2 dx to trigger u = tan(x)"
      ]
    }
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
      "trigonometric_substitution",
      "u_substitution",
      "trig_substitution"
    ],
    "source_meta": {
      "from_db_patterns": true,
      "from_db_batch2": false,
      "from_frontend_legacy": true,
      "duah_mapped": true,
      "conflicts": [
        "db:canonical_form_latex"
      ]
    },
    "tutor": {
      "pattern_id": "pattern_trig_sub_complete_square",
      "duah_source": {
        "lecture": "Lecture 04",
        "section": "Trigonometric Substitution",
        "notes": "When the quadratic is not standard, complete the square first, then map to the correct trig-sub form."
      },
      "exam_cues": [
        "Radical contains Ax^2 + Bx + C with nonzero middle term",
        "Expression is not immediately in x^2 +/- a^2 form"
      ],
      "decision_steps": [
        {
          "id": "square_complete",
          "prompt": "What is the required algebra step before substitution?",
          "examCue": "Middle x-term prevents direct trig-sub identification.",
          "duahAnchor": "L4: complete the square before choosing trig substitution.",
          "options": [
            {
              "id": "a",
              "text": "Complete the square inside the radical",
              "isCorrect": true,
              "whyCorrect": "This reveals the true substitution form.",
              "whyWrong": ""
            },
            {
              "id": "b",
              "text": "Start with x = a tan(theta) immediately",
              "isCorrect": false,
              "whyCorrect": "",
              "whyWrong": "Choosing substitution before form recognition often gives wrong identities."
            },
            {
              "id": "c",
              "text": "Apply integration by parts first",
              "isCorrect": false,
              "whyCorrect": "",
              "whyWrong": "IBP does not resolve the radical-form mismatch."
            }
          ]
        },
        {
          "id": "shift_sub",
          "prompt": "After completing the square to (ax+b)^2 + k, what follows?",
          "examCue": "Shifted variable appears naturally.",
          "duahAnchor": "L4 preprocessing: isolate a clean u before trig substitution.",
          "options": [
            {
              "id": "a",
              "text": "Set u = ax + b, then rewrite integral in u",
              "isCorrect": true,
              "whyCorrect": "This normalizes the expression for standard trig-sub cases.",
              "whyWrong": ""
            },
            {
              "id": "b",
              "text": "Keep x and substitute trig directly",
              "isCorrect": false,
              "whyCorrect": "",
              "whyWrong": "Skipping the shift keeps extra algebra clutter and increases mistakes."
            },
            {
              "id": "c",
              "text": "Use partial fractions",
              "isCorrect": false,
              "whyCorrect": "",
              "whyWrong": "Not a rational decomposition structure."
            }
          ]
        },
        {
          "id": "form_map",
          "prompt": "How do you choose the trig substitution family?",
          "examCue": "You now have sqrt(u^2 + a^2) or sqrt(a^2 - u^2) or sqrt(u^2 - a^2).",
          "duahAnchor": "L4 mapping rules by radical form.",
          "options": [
            {
              "id": "a",
              "text": "Match substitution to radical form (+ uses tan, a^2-u^2 uses sin, u^2-a^2 uses sec)",
              "isCorrect": true,
              "whyCorrect": "Correct mapping keeps the radical simplification exact.",
              "whyWrong": ""
            },
            {
              "id": "b",
              "text": "Always use u = a tan(theta)",
              "isCorrect": false,
              "whyCorrect": "",
              "whyWrong": "One substitution does not fit all radical forms."
            },
            {
              "id": "c",
              "text": "Always use half-angle identities",
              "isCorrect": false,
              "whyCorrect": "",
              "whyWrong": "Half-angle is unrelated to this radical classification step."
            }
          ]
        }
      ],
      "common_mistakes": [
        "Skipping complete-the-square",
        "Choosing trig substitution before form normalization",
        "Using the wrong trig family for the radical form"
      ],
      "fast_checks": [
        "Complete the square first",
        "Map trig-sub by radical type, not by habit"
      ]
    }
  }
];

// worker/src/index.ts
var app = new Hono2();
var PLAN_CREDITS = {
  free: 5,
  starter: 25,
  unlimited: 999
};
var FREE_FEATURE_WINDOW_SECONDS = 30 * 24 * 60 * 60;
var FREE_FEATURE_LIMIT = 3;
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
async function logCreditTransaction(db, userId, amount, type, description) {
  await db.prepare(`
    INSERT INTO credit_transactions (id, user_id, amount, type, description, created_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `).bind(
    generateId(),
    userId,
    amount,
    type,
    description,
    nowTs()
  ).run();
}
__name(logCreditTransaction, "logCreditTransaction");
async function ensurePatternWorkbenchTable(db) {
  await db.prepare(`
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
      source_meta_json TEXT NOT NULL,
      tutor_json TEXT,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `).run();
  await db.prepare(`CREATE INDEX IF NOT EXISTS idx_pattern_workbench_course ON pattern_workbench_patterns(course_id)`).run();
}
__name(ensurePatternWorkbenchTable, "ensurePatternWorkbenchTable");
async function ensurePasswordResetTokensTable(db) {
  await db.prepare(`
    CREATE TABLE IF NOT EXISTS password_reset_tokens (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      token_hash TEXT UNIQUE NOT NULL,
      expires_at INTEGER NOT NULL,
      used INTEGER DEFAULT 0,
      created_at INTEGER NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )
  `).run();
  await db.prepare(`CREATE INDEX IF NOT EXISTS idx_password_reset_token_hash ON password_reset_tokens(token_hash)`).run();
  await db.prepare(`CREATE INDEX IF NOT EXISTS idx_password_reset_user ON password_reset_tokens(user_id, created_at)`).run();
}
__name(ensurePasswordResetTokensTable, "ensurePasswordResetTokensTable");
async function ensurePasswordChangeCodesTable(db) {
  await db.prepare(`
    CREATE TABLE IF NOT EXISTS password_change_codes (
      user_id TEXT PRIMARY KEY,
      code TEXT NOT NULL,
      expires_at INTEGER NOT NULL,
      created_at INTEGER NOT NULL,
      used INTEGER DEFAULT 0,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )
  `).run();
  await db.prepare(`CREATE INDEX IF NOT EXISTS idx_password_change_codes_created_at ON password_change_codes(created_at)`).run();
}
__name(ensurePasswordChangeCodesTable, "ensurePasswordChangeCodesTable");
async function ensureSignupVerificationTable(db) {
  await db.prepare(`
    CREATE TABLE IF NOT EXISTS signup_verification_codes (
      email TEXT PRIMARY KEY,
      code TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      name TEXT,
      expires_at INTEGER NOT NULL,
      created_at INTEGER NOT NULL,
      used INTEGER DEFAULT 0
    )
  `).run();
  await db.prepare(`CREATE INDEX IF NOT EXISTS idx_signup_verification_created_at ON signup_verification_codes(created_at)`).run();
}
__name(ensureSignupVerificationTable, "ensureSignupVerificationTable");
async function ensureLoginRateLimitTable(db) {
  await db.prepare(`
    CREATE TABLE IF NOT EXISTS login_rate_limits (
      key TEXT PRIMARY KEY,
      attempts INTEGER NOT NULL DEFAULT 0,
      window_start INTEGER NOT NULL,
      blocked_until INTEGER NOT NULL DEFAULT 0,
      updated_at INTEGER NOT NULL
    )
  `).run();
  await db.prepare(`CREATE INDEX IF NOT EXISTS idx_login_rate_limits_blocked_until ON login_rate_limits(blocked_until)`).run();
}
__name(ensureLoginRateLimitTable, "ensureLoginRateLimitTable");
async function ensureTechniqueMasteryTable(db) {
  await db.prepare(`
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
  `).run();
  await db.prepare(`
    CREATE INDEX IF NOT EXISTS idx_user_technique_mastery_user
    ON user_technique_mastery(user_id, completed_at DESC)
  `).run();
}
__name(ensureTechniqueMasteryTable, "ensureTechniqueMasteryTable");
async function ensureUserMidtermsTable(db) {
  await db.prepare(`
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
  `).run();
  const addColumn = /* @__PURE__ */ __name(async (column) => {
    try {
      await db.prepare(`ALTER TABLE user_midterms ADD COLUMN ${column}`).run();
    } catch {
    }
  }, "addColumn");
  await addColumn("name TEXT");
  await addColumn("template_type TEXT");
  await addColumn("config_json TEXT");
  await addColumn('question_ids TEXT DEFAULT "[]"');
  await addColumn("current_question_index INTEGER DEFAULT 0");
  await addColumn("time_spent_seconds INTEGER DEFAULT 0");
  await addColumn('status TEXT DEFAULT "in_progress"');
  await addColumn("completed_at INTEGER");
  await addColumn("created_at INTEGER");
  await addColumn("updated_at INTEGER");
  await db.prepare(`CREATE INDEX IF NOT EXISTS idx_user_midterms_user_course_status ON user_midterms(user_id, course_id, status)`).run();
  await db.prepare(`CREATE INDEX IF NOT EXISTS idx_user_midterms_updated_at ON user_midterms(updated_at DESC)`).run();
}
__name(ensureUserMidtermsTable, "ensureUserMidtermsTable");
async function ensureFeatureUsageTable(db) {
  await db.prepare(`
    CREATE TABLE IF NOT EXISTS feature_usage (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      feature_type TEXT NOT NULL CHECK(feature_type IN ('technique', 'pattern')),
      feature_id TEXT NOT NULL,
      created_at INTEGER NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )
  `).run();
  await db.prepare(`
    CREATE INDEX IF NOT EXISTS idx_feature_usage_user_type_created
    ON feature_usage(user_id, feature_type, created_at)
  `).run();
  await db.prepare(`
    CREATE INDEX IF NOT EXISTS idx_feature_usage_user_type_feature
    ON feature_usage(user_id, feature_type, feature_id)
  `).run();
}
__name(ensureFeatureUsageTable, "ensureFeatureUsageTable");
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
    source_meta: safeParseJson(row.source_meta_json, {}),
    tutor: safeParseJson(row.tutor_json, null),
    updated_at: row.updated_at
  };
}
__name(toPatternWorkbenchDto, "toPatternWorkbenchDto");
async function seedPatternWorkbenchCatalog(db, courseId = "calc2") {
  await ensurePatternWorkbenchTable(db);
  for (const pattern of PATTERN_WORKBENCH_SEED) {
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
        source_meta_json,
        tutor_json,
        updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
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
      JSON.stringify(pattern.source_meta ?? {}),
      JSON.stringify(pattern.tutor ?? null)
    ).run();
  }
  return PATTERN_WORKBENCH_SEED.length;
}
__name(seedPatternWorkbenchCatalog, "seedPatternWorkbenchCatalog");
async function ensurePatternWorkbenchSeeded(db, courseId = "calc2") {
  await ensurePatternWorkbenchTable(db);
  const countRow = await db.prepare(
    "SELECT COUNT(*) as count FROM pattern_workbench_patterns WHERE course_id = ?"
  ).bind(courseId).first();
  if ((countRow?.count ?? 0) === 0) {
    await seedPatternWorkbenchCatalog(db, courseId);
  }
}
__name(ensurePatternWorkbenchSeeded, "ensurePatternWorkbenchSeeded");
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
app.get("/api/health", (c) => {
  return c.json({
    name: "Arkived API",
    version: "1.0.0",
    environment: c.env.ENVIRONMENT,
    status: "healthy"
  });
});
app.get("/api/topics", async (c) => {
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
app.get("/api/stats", async (c) => {
  const db = c.env.DB;
  const courseId = c.req.query("course_id") || "calc2";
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
app.get("/api/questions/public", async (c) => {
  const limit = Number(c.req.query("limit") ?? 20);
  const courseId = c.req.query("course_id") || "calc2";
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
app.get("/api/pattern-workbench/patterns", async (c) => {
  const courseId = c.req.query("course_id") || "calc2";
  await ensurePatternWorkbenchSeeded(c.env.DB, courseId);
  const results = await c.env.DB.prepare(`
    SELECT *
    FROM pattern_workbench_patterns
    WHERE course_id = ?
    ORDER BY id ASC
  `).bind(courseId).all();
  const patterns = (results.results ?? []).map((row) => toPatternWorkbenchDto(row));
  return c.json({ patterns });
});
app.get("/api/pattern-workbench/patterns/:patternId", async (c) => {
  const courseId = c.req.query("course_id") || "calc2";
  const patternId = c.req.param("patternId");
  await ensurePatternWorkbenchSeeded(c.env.DB, courseId);
  const row = await c.env.DB.prepare(`
    SELECT *
    FROM pattern_workbench_patterns
    WHERE course_id = ? AND id = ?
    LIMIT 1
  `).bind(courseId, patternId).first();
  if (!row) {
    return c.json({ error: "Pattern not found" }, 404);
  }
  return c.json({ pattern: toPatternWorkbenchDto(row) });
});
app.get("/api/topics/:topicId/public", async (c) => {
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
var nowTs = /* @__PURE__ */ __name(() => Math.floor(Date.now() / 1e3), "nowTs");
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
var PASSWORD_MIN_LENGTH = 8;
var LOGIN_RATE_LIMIT_MAX_ATTEMPTS = 5;
var LOGIN_RATE_LIMIT_WINDOW_SECONDS = 60;
var LOGIN_RATE_LIMIT_BLOCK_SECONDS = 60;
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
var requireAdmin = /* @__PURE__ */ __name(async (c, next) => {
  const env = c.env.ENVIRONMENT ?? "development";
  const key = c.req.header("x-admin-key");
  const adminSecret = c.env.ADMIN_API_KEY ?? c.env.JWT_SECRET;
  if (env !== "production") {
    if (!adminSecret || key === adminSecret) {
      await next();
      return;
    }
    return c.json({ error: "Unauthorized" }, 401);
  }
  if (!key || !adminSecret || key !== adminSecret) {
    return c.json({ error: "Unauthorized" }, 401);
  }
  await next();
}, "requireAdmin");
app.post("/init", requireAdmin, async (c) => {
  try {
    const db = c.env.DB;
    const runSql = /* @__PURE__ */ __name(async (sql) => {
      await db.prepare(sql).run();
    }, "runSql");
    const addColumn = /* @__PURE__ */ __name(async (table, columnDef) => {
      try {
        await runSql(`ALTER TABLE ${table} ADD COLUMN ${columnDef}`);
      } catch {
      }
    }, "addColumn");
    await runSql(`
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
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    try {
      await runSql(`ALTER TABLE users ADD COLUMN referral_code TEXT UNIQUE`);
    } catch {
    }
    try {
      await runSql(`CREATE INDEX IF NOT EXISTS idx_users_referral_code ON users(referral_code)`);
    } catch {
    }
    await runSql(`
      CREATE TABLE IF NOT EXISTS sessions (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        expires_at TIMESTAMP NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      )
    `);
    await runSql(`
      CREATE TABLE IF NOT EXISTS courses (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        description TEXT,
        exam_count INTEGER DEFAULT 0,
        is_active BOOLEAN DEFAULT TRUE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    await runSql(`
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
    await runSql(`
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
    await runSql(`
      CREATE TABLE IF NOT EXISTS exam_questions (
        id TEXT PRIMARY KEY,
        exam_id TEXT NOT NULL,
        course_id TEXT NOT NULL,
        question_number TEXT NOT NULL,

        -- Content
        question_text TEXT NOT NULL,
        solution_steps TEXT NOT NULL,
        answer TEXT NOT NULL,

        -- Categorization
        topic_id TEXT NOT NULL,
        section TEXT NOT NULL CHECK(section IN ('3.1', '3.2', '3.3', '3.4', '3.7', '4.1', '4.2', '4.5')),

        -- Metadata
        techniques TEXT NOT NULL,
        points INTEGER NOT NULL,
        difficulty INTEGER CHECK(difficulty BETWEEN 1 AND 5),
        is_tricky INTEGER DEFAULT 0,
        estimated_time INTEGER,

        -- Subparts (if question has a, b, c parts)
        has_subparts INTEGER DEFAULT 0,
        subparts_json TEXT,

        -- Pattern matching
        canonical_form TEXT,
        similar_to_exams TEXT,

        -- Source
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
    await addColumn("users", "name TEXT");
    await addColumn("users", "credits_reset_at INTEGER");
    await addColumn("users", "stripe_customer_id TEXT");
    await addColumn("users", "stripe_subscription_id TEXT");
    await addColumn("users", 'plan TEXT DEFAULT "free"');
    await addColumn("users", "monthly_credits INTEGER DEFAULT 5");
    await addColumn("users", "has_unlimited INTEGER DEFAULT 0");
    await addColumn("users", "unlimited_until INTEGER");
    await addColumn("topics", "section TEXT");
    await addColumn("questions", "exam_id TEXT");
    await addColumn("questions", "pattern_id TEXT");
    await addColumn("questions", "techniques TEXT");
    await addColumn("questions", "difficulty_reason TEXT");
    await addColumn("questions", "frequency_score DECIMAL(3,2)");
    await addColumn("exams", "difficulty_label TEXT");
    await addColumn("exams", "course_code TEXT");
    await addColumn("questions", "question_number TEXT");
    await addColumn("questions", "section TEXT");
    await addColumn("questions", "is_tricky INTEGER DEFAULT 0");
    await addColumn("questions", "subparts_json TEXT");
    await addColumn("questions", "canonical_form TEXT");
    await addColumn("questions", "similar_to_exams TEXT");
    await addColumn("questions", 'source_type TEXT DEFAULT "exam_archive"');
    await runSql(`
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
    await runSql(`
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
    await runSql(`
      CREATE TABLE IF NOT EXISTS contact_submissions (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        email TEXT NOT NULL,
        subject TEXT,
        message TEXT NOT NULL,
        page_url TEXT,
        user_agent TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        status TEXT DEFAULT 'new'
      )
    `);
    await runSql(`
      CREATE TABLE IF NOT EXISTS password_change_codes (
        user_id TEXT PRIMARY KEY,
        code TEXT NOT NULL,
        expires_at INTEGER NOT NULL,
        created_at INTEGER NOT NULL,
        used INTEGER DEFAULT 0,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      )
    `);
    await runSql(`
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
    await runSql(`
      CREATE TABLE IF NOT EXISTS login_rate_limits (
        key TEXT PRIMARY KEY,
        attempts INTEGER NOT NULL DEFAULT 0,
        window_start INTEGER NOT NULL,
        blocked_until INTEGER NOT NULL DEFAULT 0,
        updated_at INTEGER NOT NULL
      )
    `);
    await runSql(`CREATE INDEX IF NOT EXISTS idx_users_email ON users(email)`);
    await runSql(`CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id)`);
    await runSql(`CREATE INDEX IF NOT EXISTS idx_topics_course ON topics(course_id)`);
    await runSql(`CREATE INDEX IF NOT EXISTS idx_topics_category ON topics(category)`);
    await runSql(`CREATE INDEX IF NOT EXISTS idx_exam_questions_topic ON exam_questions(topic_id)`);
    await runSql(`CREATE INDEX IF NOT EXISTS idx_exam_questions_course ON exam_questions(course_id)`);
    await runSql(`CREATE INDEX IF NOT EXISTS idx_exam_questions_section ON exam_questions(section)`);
    await runSql(`CREATE INDEX IF NOT EXISTS idx_transactions_user_type ON credit_transactions(user_id, type)`);
    await runSql(`CREATE INDEX IF NOT EXISTS idx_transactions_user_created ON credit_transactions(user_id, created_at)`);
    await runSql(`CREATE INDEX IF NOT EXISTS idx_password_reset_token_hash ON password_reset_tokens(token_hash)`);
    await runSql(`CREATE INDEX IF NOT EXISTS idx_password_reset_user ON password_reset_tokens(user_id, created_at)`);
    await runSql(`CREATE INDEX IF NOT EXISTS idx_login_rate_limits_blocked_until ON login_rate_limits(blocked_until)`);
    await runSql(`
      INSERT OR IGNORE INTO courses (id, name, description, exam_count) VALUES
      ('calc2', 'Calculus 2', 'Integration techniques, series, parametric equations, and applications', 5)
    `);
    return c.json({ success: true, message: "Database initialized successfully" });
  } catch (error) {
    console.error("Database initialization error:", error);
    return c.json({ success: false, error: String(error) }, 500);
  }
});
app.post("/api/admin/seed-mth240", requireAdmin, async (c) => {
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
app.post("/api/admin/seed-pattern-workbench", requireAdmin, async (c) => {
  try {
    const courseId = c.req.query("course_id") || "calc2";
    const count = await seedPatternWorkbenchCatalog(c.env.DB, courseId);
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
app.post("/api/admin/create-test-users", requireAdmin, async (c) => {
  try {
    const db = c.env.DB;
    const { saltHex, hashHex } = await hashPassword("test123");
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
      nowTs() + 30 * 24 * 3600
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
      nowTs() + 365 * 24 * 3600,
      nowTs() + 30 * 24 * 3600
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
app.post("/api/auth/register/request-code", requireTrustedOrigin, async (c) => {
  const body = await json(c);
  if (!body.email || !body.password)
    return c.json({ error: "Missing fields" }, 400);
  const email = body.email.trim().toLowerCase();
  if (!email)
    return c.json({ error: "Missing fields" }, 400);
  const passwordValidationError = validatePassword(body.password);
  if (passwordValidationError)
    return c.json({ error: passwordValidationError }, 400);
  await ensureSignupVerificationTable(c.env.DB);
  const existing = await c.env.DB.prepare("SELECT id FROM users WHERE email = ?").bind(email).first();
  if (existing)
    return c.json({ error: "Email already registered" }, 409);
  if (!c.env.RESEND_API_KEY) {
    return c.json({ error: "Email verification is temporarily unavailable. Please try again later." }, 503);
  }
  const { saltHex, hashHex } = await hashPassword(body.password);
  const passwordHash = `${saltHex}:${hashHex}`;
  const verificationCode = Math.floor(1e5 + Math.random() * 9e5).toString();
  const now = nowTs();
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
    await sendEmailViaResend({
      apiKey: c.env.RESEND_API_KEY,
      from: getResendFromAddress(c.env),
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
app.post("/api/auth/register", requireTrustedOrigin, async (c) => {
  const body = await json(c);
  if (!body.email || !body.password || !body.code)
    return c.json({ error: "Missing fields" }, 400);
  const email = body.email.trim().toLowerCase();
  if (!email)
    return c.json({ error: "Missing fields" }, 400);
  const passwordValidationError = validatePassword(body.password);
  if (passwordValidationError)
    return c.json({ error: passwordValidationError }, 400);
  await ensureSignupVerificationTable(c.env.DB);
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
  if (nowTs() > Number(pending.expires_at || 0))
    return c.json({ error: "Verification code expired. Request a new code." }, 400);
  if (String(body.code).trim() !== String(pending.code))
    return c.json({ error: "Invalid verification code." }, 400);
  const passwordMatchesRequest = await verifyPassword(body.password, pending.password_hash);
  if (!passwordMatchesRequest) {
    return c.json({ error: "Password does not match the verified signup request." }, 400);
  }
  const userId = crypto.randomUUID();
  const createdAt = nowTs();
  const creditsResetAt = nowTs() + 30 * 24 * 3600;
  const referralCode = body.referral_code?.trim().toUpperCase();
  let referrerId = null;
  if (referralCode) {
    const referrer = await c.env.DB.prepare("SELECT id FROM users WHERE referral_code = ?").bind(referralCode).first();
    if (referrer) {
      referrerId = referrer.id;
    }
  }
  await c.env.DB.prepare(
    "INSERT INTO users (id, email, password_hash, credits, plan, monthly_credits, has_unlimited, unlimited_until, credits_reset_at, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)"
  ).bind(userId, email, pending.password_hash, 5, "free", 5, 0, null, creditsResetAt, createdAt, createdAt).run();
  if (referrerId) {
    try {
      await c.env.DB.prepare(`
        CREATE TABLE IF NOT EXISTS referrals (
          id TEXT PRIMARY KEY,
          referrer_id TEXT NOT NULL,
          referred_user_id TEXT NOT NULL,
          credits_awarded INTEGER DEFAULT 0,
          created_at INTEGER NOT NULL,
          FOREIGN KEY (referrer_id) REFERENCES users(id) ON DELETE CASCADE,
          FOREIGN KEY (referred_user_id) REFERENCES users(id) ON DELETE CASCADE
        )
      `).run();
      await c.env.DB.prepare(`CREATE INDEX IF NOT EXISTS idx_referrals_referrer ON referrals(referrer_id)`).run();
      await c.env.DB.prepare(
        "INSERT INTO referrals (id, referrer_id, referred_user_id, credits_awarded, created_at) VALUES (?, ?, ?, ?, ?)"
      ).bind(generateId(), referrerId, userId, 5, createdAt).run();
      await c.env.DB.prepare("UPDATE users SET credits = credits + 5 WHERE id = ?").bind(referrerId).run();
      await logCreditTransaction(c.env.DB, referrerId, 5, "referral_bonus", `Referral bonus for ${email}`);
    } catch (err) {
      console.error("Referral processing error:", err);
    }
  }
  await c.env.DB.prepare("UPDATE signup_verification_codes SET used = 1 WHERE email = ?").bind(email).run();
  if (c.env.RESEND_API_KEY) {
    try {
      await sendEmailViaResend({
        apiKey: c.env.RESEND_API_KEY,
        from: getResendFromAddress(c.env),
        to: email,
        subject: "Welcome to Arkived",
        html: `
          <p>Welcome to Arkived.</p>
          <p>Your account is ready with 5 monthly credits. Start from your dashboard.</p>
        `,
        text: "Welcome to Arkived. Your account is ready with 5 monthly credits."
      });
    } catch (error) {
      console.error("Welcome email failed:", error);
    }
  }
  const sessionId = crypto.randomUUID();
  await c.env.DB.prepare("INSERT INTO sessions (id, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)").bind(sessionId, userId, nowTs() + 7 * 24 * 3600, nowTs()).run();
  return c.json({
    success: true,
    token: sessionId,
    user: { id: userId, email, credits: 5, plan: "free", has_unlimited: 0, created_at: createdAt }
  });
});
app.post("/api/auth/login", requireTrustedOrigin, async (c) => {
  const body = await json(c);
  if (!body.email || !body.password)
    return c.json({ error: "Missing fields" }, 400);
  const email = body.email.trim().toLowerCase();
  if (!email)
    return c.json({ error: "Missing fields" }, 400);
  const loginRateLimitKey = await getLoginRateLimitKey(c, email);
  const rateLimitStatus = await checkLoginRateLimit(c.env.DB, loginRateLimitKey);
  if (rateLimitStatus.limited) {
    return c.json({
      error: "Too many login attempts. Please try again shortly.",
      retry_after_seconds: rateLimitStatus.retryAfterSeconds
    }, 429);
  }
  const user = await c.env.DB.prepare("SELECT * FROM users WHERE email = ?").bind(email).first();
  if (!user) {
    const retryAfter = await recordLoginFailure(c.env.DB, loginRateLimitKey);
    if (retryAfter > 0) {
      return c.json({
        error: "Too many login attempts. Please try again shortly.",
        retry_after_seconds: retryAfter
      }, 429);
    }
    return c.json({ error: "Invalid credentials" }, 401);
  }
  const valid = await verifyPassword(body.password, user.password_hash);
  if (!valid) {
    const retryAfter = await recordLoginFailure(c.env.DB, loginRateLimitKey);
    if (retryAfter > 0) {
      return c.json({
        error: "Too many login attempts. Please try again shortly.",
        retry_after_seconds: retryAfter
      }, 429);
    }
    return c.json({ error: "Invalid credentials" }, 401);
  }
  await clearLoginRateLimit(c.env.DB, loginRateLimitKey);
  const sessionId = crypto.randomUUID();
  await c.env.DB.prepare("INSERT INTO sessions (id, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)").bind(sessionId, user.id, nowTs() + 7 * 24 * 3600, nowTs()).run();
  return c.json({
    success: true,
    token: sessionId,
    user: { id: user.id, email: user.email, credits: user.credits, plan: user.plan, has_unlimited: user.has_unlimited, created_at: user.created_at }
  });
});
app.post("/api/auth/forgot-password", requireTrustedOrigin, async (c) => {
  const body = await json(c);
  const email = body.email?.trim().toLowerCase();
  if (!email)
    return c.json({ error: "Email is required" }, 400);
  await ensurePasswordResetTokensTable(c.env.DB);
  const user = await c.env.DB.prepare("SELECT id, email, name FROM users WHERE email = ?").bind(email).first();
  if (user) {
    const rawToken = generateSecureToken();
    const tokenHash = await sha256Hex(rawToken);
    const expiresAt = nowTs() + 60 * 60;
    const createdAt = nowTs();
    await c.env.DB.prepare(`
      INSERT INTO password_reset_tokens (id, user_id, token_hash, expires_at, used, created_at)
      VALUES (?, ?, ?, ?, 0, ?)
    `).bind(crypto.randomUUID(), user.id, tokenHash, expiresAt, createdAt).run();
    const resetUrl = `${getRequestOrigin(c)}/reset-password?token=${encodeURIComponent(rawToken)}`;
    if (c.env.RESEND_API_KEY) {
      const fromEmail = getResendFromAddress(c.env);
      try {
        await sendEmailViaResend({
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
app.post("/api/auth/reset-password/verify", requireTrustedOrigin, async (c) => {
  const body = await json(c);
  if (!body.token)
    return c.json({ error: "Missing token" }, 400);
  await ensurePasswordResetTokensTable(c.env.DB);
  const tokenHash = await sha256Hex(body.token);
  const tokenRecord = await c.env.DB.prepare(`
    SELECT id
    FROM password_reset_tokens
    WHERE token_hash = ? AND used = 0 AND expires_at > ?
    LIMIT 1
  `).bind(tokenHash, nowTs()).first();
  if (!tokenRecord)
    return c.json({ error: "Invalid or expired token" }, 400);
  return c.json({ valid: true });
});
app.post("/api/auth/reset-password", requireTrustedOrigin, async (c) => {
  const body = await json(c);
  if (!body.token || !body.password)
    return c.json({ error: "Missing token or password" }, 400);
  const passwordValidationError = validatePassword(body.password);
  if (passwordValidationError)
    return c.json({ error: passwordValidationError }, 400);
  await ensurePasswordResetTokensTable(c.env.DB);
  const tokenHash = await sha256Hex(body.token);
  const tokenRecord = await c.env.DB.prepare(`
    SELECT id, user_id
    FROM password_reset_tokens
    WHERE token_hash = ? AND used = 0 AND expires_at > ?
    ORDER BY created_at DESC
    LIMIT 1
  `).bind(tokenHash, nowTs()).first();
  if (!tokenRecord)
    return c.json({ error: "Invalid or expired token" }, 400);
  const { saltHex, hashHex } = await hashPassword(body.password);
  const passwordHash = `${saltHex}:${hashHex}`;
  await c.env.DB.prepare("UPDATE users SET password_hash = ?, updated_at = ? WHERE id = ?").bind(passwordHash, nowTs(), tokenRecord.user_id).run();
  await c.env.DB.prepare("UPDATE password_reset_tokens SET used = 1 WHERE id = ?").bind(tokenRecord.id).run();
  await c.env.DB.prepare("DELETE FROM sessions WHERE user_id = ?").bind(tokenRecord.user_id).run();
  return c.json({ success: true, message: "Password reset successful. Please sign in again." });
});
app.post("/api/auth/logout", requireTrustedOrigin, requireAuth, async (c) => {
  const token = getAuthToken(c);
  if (token) {
    await c.env.DB.prepare("DELETE FROM sessions WHERE id = ?").bind(token).run();
  }
  return c.json({ success: true });
});
app.get("/api/auth/me", requireAuth, async (c) => {
  const userId = c.get("userId");
  const user = await ensureMonthlyCredits(c.env.DB, userId);
  if (!user)
    return c.json({ error: "Not found" }, 404);
  const effectivePlan = isUnlimitedPlan(user) ? "unlimited" : user.plan;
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
      created_at: user.created_at
    }
  });
});
app.get("/api/usage/limits", requireAuth, async (c) => {
  const userId = c.get("userId");
  const db = c.env.DB;
  await ensureFeatureUsageTable(db);
  const user = await ensureMonthlyCredits(db, userId);
  if (!user)
    return c.json({ error: "Not found" }, 404);
  const effectivePlan = isUnlimitedPlan(user) ? "unlimited" : user.plan;
  const sinceTs = nowTs() - FREE_FEATURE_WINDOW_SECONDS;
  const [techniquesUsed, patternsUsed] = await Promise.all([
    getDistinctFeatureUsageCount(db, userId, "technique", sinceTs),
    getDistinctFeatureUsageCount(db, userId, "pattern", sinceTs)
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
      technique: FREE_FEATURE_LIMIT,
      pattern: FREE_FEATURE_LIMIT
    },
    usage: {
      technique: techniquesUsed,
      pattern: patternsUsed
    },
    remaining: {
      technique: Math.max(0, FREE_FEATURE_LIMIT - techniquesUsed),
      pattern: Math.max(0, FREE_FEATURE_LIMIT - patternsUsed)
    }
  });
});
app.post("/api/usage/track", requireTrustedOrigin, requireAuth, async (c) => {
  const userId = c.get("userId");
  const db = c.env.DB;
  await ensureFeatureUsageTable(db);
  const body = await json(c);
  const featureType = body.feature_type === "technique" || body.feature_type === "pattern" ? body.feature_type : null;
  const featureId = (body.feature_id || "").trim();
  if (!featureType || !featureId) {
    return c.json({ error: "feature_type and feature_id are required" }, 400);
  }
  if (!/^[a-zA-Z0-9_-]{2,120}$/.test(featureId)) {
    return c.json({ error: "Invalid feature_id format" }, 400);
  }
  const user = await ensureMonthlyCredits(db, userId);
  if (!user)
    return c.json({ error: "Not found" }, 404);
  const effectivePlan = isUnlimitedPlan(user) ? "unlimited" : user.plan;
  const now = nowTs();
  const sinceTs = now - FREE_FEATURE_WINDOW_SECONDS;
  const usedInWindow = await hasUsedFeatureInWindow(db, userId, featureType, featureId, sinceTs);
  const distinctCount = await getDistinctFeatureUsageCount(db, userId, featureType, sinceTs);
  if (effectivePlan === "free" && !usedInWindow && distinctCount >= FREE_FEATURE_LIMIT) {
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
  `).bind(generateId(), userId, featureType, featureId, now).run();
  const updatedDistinctCount = await getDistinctFeatureUsageCount(db, userId, featureType, sinceTs);
  return c.json({
    tracked: true,
    feature_type: featureType,
    feature_id: featureId,
    plan: effectivePlan,
    usage_in_window: updatedDistinctCount,
    limit: effectivePlan === "free" ? FREE_FEATURE_LIMIT : null,
    remaining: effectivePlan === "free" ? Math.max(0, FREE_FEATURE_LIMIT - updatedDistinctCount) : null,
    window_days: 30
  });
});
app.get("/api/credits/balance", requireAuth, async (c) => {
  const userId = c.get("userId");
  const user = await ensureMonthlyCredits(c.env.DB, userId);
  if (!user)
    return c.json({ error: "Not found" }, 404);
  const unlimited = isUnlimitedPlan(user);
  return c.json({
    credits: user.credits,
    has_unlimited: unlimited ? 1 : 0,
    unlimited_until: user.unlimited_until,
    credits_reset_at: user.credits_reset_at,
    plan: user.plan,
    monthly_credits: user.monthly_credits
  });
});
app.get("/api/credits/transactions", requireAuth, async (c) => {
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
app.get("/api/user/stats", requireAuth, async (c) => {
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
app.get("/api/user/referral-code", requireAuth, async (c) => {
  const userId = c.get("userId");
  const db = c.env.DB;
  await db.prepare(`
    CREATE TABLE IF NOT EXISTS referrals (
      id TEXT PRIMARY KEY,
      referrer_id TEXT NOT NULL,
      referred_user_id TEXT NOT NULL,
      credits_awarded INTEGER DEFAULT 0,
      created_at INTEGER NOT NULL,
      FOREIGN KEY (referrer_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (referred_user_id) REFERENCES users(id) ON DELETE CASCADE
    )
  `).run();
  await db.prepare(`CREATE INDEX IF NOT EXISTS idx_referrals_referrer ON referrals(referrer_id)`).run();
  let user = await db.prepare("SELECT referral_code FROM users WHERE id = ?").bind(userId).first();
  if (!user)
    return c.json({ error: "User not found" }, 404);
  if (!user.referral_code) {
    const referralCode = generateReferralCode();
    await db.prepare("UPDATE users SET referral_code = ? WHERE id = ?").bind(referralCode, userId).run();
    user = { referral_code: referralCode };
  }
  const referrals = await db.prepare(`
    SELECT COUNT(*) as count, SUM(credits_awarded) as totalCredits
    FROM referrals WHERE referrer_id = ?
  `).bind(userId).first();
  return c.json({
    referral_code: user.referral_code,
    referrals_count: referrals?.count ?? 0,
    total_credits_earned: referrals?.totalCredits ?? 0
  });
});
app.post("/api/user/delete-account", requireAuth, async (c) => {
  const userId = c.get("userId");
  const db = c.env.DB;
  try {
    const user = await db.prepare("SELECT email, stripe_subscription_id, stripe_customer_id FROM users WHERE id = ?").bind(userId).first();
    if (!user) {
      return c.json({ error: "User not found" }, 404);
    }
    await db.prepare("DELETE FROM users WHERE id = ?").bind(userId).run();
    deleteCookie(c, "session");
    return c.json({
      success: true,
      message: "Account deleted successfully"
    });
  } catch (error) {
    console.error("Delete account error:", error);
    return c.json({ error: "Failed to delete account", message: error.message }, 500);
  }
});
app.post("/api/user/request-password-change", requireTrustedOrigin, requireAuth, async (c) => {
  const userId = c.get("userId");
  const db = c.env.DB;
  try {
    await ensurePasswordChangeCodesTable(db);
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
    await sendEmailViaResend({
      apiKey: c.env.RESEND_API_KEY,
      from: getResendFromAddress(c.env),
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
app.post("/api/user/change-password", requireTrustedOrigin, requireAuth, async (c) => {
  const userId = c.get("userId");
  const db = c.env.DB;
  try {
    await ensurePasswordChangeCodesTable(db);
    const body = await c.req.json();
    if (!body.code || !body.newPassword) {
      return c.json({ error: "Missing verification code or new password" }, 400);
    }
    const passwordValidationError = validatePassword(body.newPassword);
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
    const { saltHex, hashHex } = await hashPassword(body.newPassword);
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
app.post("/api/user/technique-mastered", requireAuth, async (c) => {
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
    await ensureTechniqueMasteryTable(db);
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
app.get("/api/user/technique-mastery", requireAuth, async (c) => {
  const userId = c.get("userId");
  const db = c.env.DB;
  try {
    await ensureTechniqueMasteryTable(db);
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
var FREE_TIER_TECHNIQUE_LIMIT = 3;
var FREE_TIER_PATTERN_LIMIT = 3;
var USAGE_WINDOW_DAYS = 30;
app.post("/api/usage/track", requireTrustedOrigin, requireAuth, async (c) => {
  const userId = c.get("userId");
  const db = c.env.DB;
  try {
    const body = await json(c);
    const featureType = body.featureType;
    const featureId = body.featureId;
    if (!featureType || !featureId) {
      return c.json({ error: "featureType and featureId are required" }, 400);
    }
    if (featureType !== "technique" && featureType !== "pattern") {
      return c.json({ error: 'featureType must be "technique" or "pattern"' }, 400);
    }
    await ensureFeatureUsageTable(db);
    const user = await db.prepare("SELECT plan, has_unlimited, unlimited_until FROM users WHERE id = ?").bind(userId).first();
    const isPaid = user?.plan === "starter" || user?.plan === "unlimited" || isUnlimitedPlan(user);
    if (!isPaid) {
      const windowStart = Date.now() - USAGE_WINDOW_DAYS * 24 * 60 * 60 * 1e3;
      const usageCount = await db.prepare(`
        SELECT COUNT(DISTINCT feature_id) as count
        FROM feature_usage
        WHERE user_id = ? AND feature_type = ? AND created_at > ?
      `).bind(userId, featureType, windowStart).first();
      const limit = featureType === "technique" ? FREE_TIER_TECHNIQUE_LIMIT : FREE_TIER_PATTERN_LIMIT;
      const currentCount = usageCount?.count ?? 0;
      const alreadyTracked = await db.prepare(`
        SELECT 1 FROM feature_usage
        WHERE user_id = ? AND feature_type = ? AND feature_id = ? AND created_at > ?
      `).bind(userId, featureType, featureId, windowStart).first();
      if (!alreadyTracked && currentCount >= limit) {
        return c.json({
          code: "FEATURE_LOCKED",
          message: `You've reached the free limit of ${limit} ${featureType}s this month. Upgrade to continue.`,
          feature: featureType,
          action: "usage_limit",
          current_plan: "free",
          required_plan: "starter",
          upgrade_path: "/upgrade",
          used: currentCount,
          limit
        }, 403);
      }
    }
    await db.prepare(`
      INSERT INTO feature_usage (user_id, feature_type, feature_id, created_at)
      VALUES (?, ?, ?, ?)
      ON CONFLICT(user_id, feature_type, feature_id) DO UPDATE SET created_at = excluded.created_at
    `).bind(userId, featureType, featureId, Date.now()).run();
    return c.json({ success: true });
  } catch (error) {
    console.error("Usage tracking error:", error);
    return c.json({ error: "Failed to track usage" }, 500);
  }
});
app.get("/api/usage/limits", requireAuth, async (c) => {
  const userId = c.get("userId");
  const db = c.env.DB;
  try {
    await ensureFeatureUsageTable(db);
    const user = await db.prepare("SELECT plan, has_unlimited, unlimited_until FROM users WHERE id = ?").bind(userId).first();
    const isPaid = user?.plan === "starter" || user?.plan === "unlimited" || isUnlimitedPlan(user);
    if (isPaid) {
      return c.json({
        isPaid: true,
        techniques: { used: 0, limit: Infinity, remaining: Infinity, featureIds: [] },
        patterns: { used: 0, limit: Infinity, remaining: Infinity, featureIds: [] }
      });
    }
    const windowStart = Date.now() - USAGE_WINDOW_DAYS * 24 * 60 * 60 * 1e3;
    const techniqueUsage = await db.prepare(`
      SELECT DISTINCT feature_id FROM feature_usage
      WHERE user_id = ? AND feature_type = 'technique' AND created_at > ?
      ORDER BY created_at DESC
    `).bind(userId, windowStart).all();
    const patternUsage = await db.prepare(`
      SELECT DISTINCT feature_id FROM feature_usage
      WHERE user_id = ? AND feature_type = 'pattern' AND created_at > ?
      ORDER BY created_at DESC
    `).bind(userId, windowStart).all();
    const techniqueIds = (techniqueUsage.results ?? []).map((r) => r.feature_id);
    const patternIds = (patternUsage.results ?? []).map((r) => r.feature_id);
    return c.json({
      isPaid: false,
      techniques: {
        used: techniqueIds.length,
        limit: FREE_TIER_TECHNIQUE_LIMIT,
        remaining: Math.max(0, FREE_TIER_TECHNIQUE_LIMIT - techniqueIds.length),
        featureIds: techniqueIds
      },
      patterns: {
        used: patternIds.length,
        limit: FREE_TIER_PATTERN_LIMIT,
        remaining: Math.max(0, FREE_TIER_PATTERN_LIMIT - patternIds.length),
        featureIds: patternIds
      }
    });
  } catch (error) {
    console.error("Usage limits error:", error);
    return c.json({ error: "Failed to get usage limits" }, 500);
  }
});
var parsePaidPlan = /* @__PURE__ */ __name((raw2) => {
  if (raw2 === "starter" || raw2 === "unlimited")
    return raw2;
  return null;
}, "parsePaidPlan");
var getPlanFromPriceId = /* @__PURE__ */ __name((env, priceId) => {
  if (!priceId)
    return null;
  if (env.STRIPE_PRICE_ID_STARTER && priceId === env.STRIPE_PRICE_ID_STARTER)
    return "starter";
  if (env.STRIPE_PRICE_ID_UNLIMITED && priceId === env.STRIPE_PRICE_ID_UNLIMITED)
    return "unlimited";
  return null;
}, "getPlanFromPriceId");
var resolvePlanFromSubscription = /* @__PURE__ */ __name(async (env, subscriptionId) => {
  if (!subscriptionId || !env.STRIPE_SECRET_KEY)
    return null;
  const subscription = await stripeApiRequest(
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
app.post("/api/stripe/create-checkout", requireTrustedOrigin, requireAuth, async (c) => {
  const userId = c.get("userId");
  const db = c.env.DB;
  try {
    if (!c.env.STRIPE_SECRET_KEY) {
      return c.json({ error: "Stripe is not configured on server" }, 500);
    }
    const body = await json(c);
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
        customer = await stripeApiRequest(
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
      await db.prepare("UPDATE users SET stripe_customer_id = ?, updated_at = ? WHERE id = ?").bind(customerId, nowTs(), userId).run();
    }
    const origin = getRequestOrigin(c);
    let session;
    try {
      session = await stripeApiRequest(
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
app.post("/api/stripe/setup-intent", requireTrustedOrigin, requireAuth, async (c) => {
  const userId = c.get("userId");
  const db = c.env.DB;
  try {
    if (!c.env.STRIPE_SECRET_KEY) {
      return c.json({ error: "Stripe is not configured on server" }, 500);
    }
    const user = await db.prepare("SELECT email, stripe_customer_id FROM users WHERE id = ?").bind(userId).first();
    if (!user) {
      return c.json({ error: "User not found" }, 404);
    }
    let customerId = user.stripe_customer_id;
    if (!customerId) {
      const customer = await stripeApiRequest(
        c.env.STRIPE_SECRET_KEY,
        "POST",
        "/customers",
        {
          email: user.email,
          "metadata[userId]": userId
        }
      );
      customerId = customer.id;
      await db.prepare("UPDATE users SET stripe_customer_id = ?, updated_at = ? WHERE id = ?").bind(customerId, nowTs(), userId).run();
    }
    const setupIntent = await stripeApiRequest(
      c.env.STRIPE_SECRET_KEY,
      "POST",
      "/setup_intents",
      {
        customer: customerId,
        "metadata[userId]": userId,
        usage: "off_session"
      }
    );
    return c.json({
      client_secret: setupIntent.client_secret,
      customer_id: customerId
    });
  } catch (error) {
    console.error("Setup intent error:", error?.message || "Unknown error");
    return c.json({ error: "Failed to create setup intent", details: error?.message }, 500);
  }
});
app.post("/api/stripe/subscribe", requireTrustedOrigin, requireAuth, async (c) => {
  const userId = c.get("userId");
  const db = c.env.DB;
  try {
    if (!c.env.STRIPE_SECRET_KEY) {
      return c.json({ error: "Stripe is not configured on server" }, 500);
    }
    const body = await json(c);
    const plan = parsePaidPlan(body.plan || "unlimited");
    if (!plan) {
      return c.json({ error: "Invalid plan selected" }, 400);
    }
    const priceId = plan === "starter" ? c.env.STRIPE_PRICE_ID_STARTER : c.env.STRIPE_PRICE_ID_UNLIMITED;
    if (!priceId) {
      return c.json({ error: `${plan} plan checkout is not configured on server` }, 500);
    }
    if (!body.payment_method_id || !body.customer_id) {
      return c.json({ error: "Payment method and customer ID required" }, 400);
    }
    await stripeApiRequest(
      c.env.STRIPE_SECRET_KEY,
      "POST",
      `/payment_methods/${body.payment_method_id}/attach`,
      {
        customer: body.customer_id
      }
    );
    const subscription = await stripeApiRequest(
      c.env.STRIPE_SECRET_KEY,
      "POST",
      "/subscriptions",
      {
        customer: body.customer_id,
        "items[0][price]": priceId,
        default_payment_method: body.payment_method_id,
        "metadata[userId]": userId,
        "metadata[plan]": plan,
        expand: ["latest_invoice.payment_intent"]
      }
    );
    await setUserPaidPlan(db, userId, plan, {
      customerId: body.customer_id,
      subscriptionId: subscription.id,
      source: `Embedded subscribe (${plan})`
    });
    return c.json({
      subscription_id: subscription.id,
      status: subscription.status,
      plan
    });
  } catch (error) {
    console.error("Subscribe error:", error?.message || "Unknown error");
    return c.json({ error: "Failed to create subscription", details: error?.message }, 500);
  }
});
app.get("/api/stripe/session/:sessionId", requireAuth, async (c) => {
  const userId = c.get("userId");
  const sessionId = c.req.param("sessionId");
  const db = c.env.DB;
  if (!c.env.STRIPE_SECRET_KEY) {
    return c.json({ error: "Stripe is not configured on server" }, 500);
  }
  try {
    const session = await stripeApiRequest(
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
      await setUserPaidPlan(db, userId, resolvedPlan || "unlimited", {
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
app.get("/api/stripe/session/public/:sessionId", requireTrustedOrigin, async (c) => {
  const sessionId = c.req.param("sessionId");
  const db = c.env.DB;
  if (!c.env.STRIPE_SECRET_KEY) {
    return c.json({ error: "Stripe is not configured on server" }, 500);
  }
  try {
    const session = await stripeApiRequest(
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
      await setUserPaidPlan(db, sessionUserId, resolvedPlan || "unlimited", {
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
app.post("/api/stripe/cancel-subscription", requireTrustedOrigin, requireAuth, async (c) => {
  const userId = c.get("userId");
  const db = c.env.DB;
  if (!c.env.STRIPE_SECRET_KEY) {
    return c.json({ error: "Stripe is not configured on server" }, 500);
  }
  try {
    const user = await db.prepare("SELECT stripe_subscription_id FROM users WHERE id = ?").bind(userId).first();
    if (!user?.stripe_subscription_id) {
      return c.json({ error: "No active subscription found" }, 400);
    }
    await stripeApiRequest(
      c.env.STRIPE_SECRET_KEY,
      "DELETE",
      `/subscriptions/${user.stripe_subscription_id}`
    );
    await setUserFreePlan(db, userId);
    return c.json({ success: true, message: "Subscription cancelled" });
  } catch (error) {
    console.error("Stripe cancel subscription error:", error);
    return c.json({ error: "Failed to cancel subscription", details: error.message }, 500);
  }
});
app.get("/api/stripe/subscription", requireTrustedOrigin, requireAuth, async (c) => {
  const userId = c.get("userId");
  const db = c.env.DB;
  if (!c.env.STRIPE_SECRET_KEY) {
    return c.json({ error: "Stripe is not configured on server" }, 500);
  }
  try {
    const user = await db.prepare("SELECT stripe_customer_id, stripe_subscription_id, plan, unlimited_until FROM users WHERE id = ?").bind(userId).first();
    if (!user?.stripe_subscription_id) {
      return c.json({ error: "No active subscription found" }, 404);
    }
    const subscription = await stripeApiRequest(
      c.env.STRIPE_SECRET_KEY,
      "GET",
      `/subscriptions/${user.stripe_subscription_id}`
    );
    return c.json({
      id: subscription.id,
      status: subscription.status,
      current_period_end: subscription.current_period_end,
      current_period_start: subscription.current_period_start,
      cancel_at_period_end: subscription.cancel_at_period_end,
      canceled_at: subscription.canceled_at,
      plan_name: user.plan,
      price: subscription.items.data[0]?.price.unit_amount ? subscription.items.data[0].price.unit_amount / 100 : 0
    });
  } catch (error) {
    console.error("Get subscription error:", error?.message || "Unknown error");
    return c.json({ error: "Failed to fetch subscription", details: error?.message }, 500);
  }
});
app.get("/api/stripe/invoices", requireTrustedOrigin, requireAuth, async (c) => {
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
    const invoices = await stripeApiRequest(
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
app.post("/api/stripe/update-payment-method", requireTrustedOrigin, requireAuth, async (c) => {
  const userId = c.get("userId");
  const db = c.env.DB;
  if (!c.env.STRIPE_SECRET_KEY) {
    return c.json({ error: "Stripe is not configured on server" }, 500);
  }
  try {
    const user = await db.prepare("SELECT stripe_customer_id FROM users WHERE id = ?").bind(userId).first();
    if (!user?.stripe_customer_id) {
      return c.json({ error: "No customer record found" }, 404);
    }
    const setupIntent = await stripeApiRequest(
      c.env.STRIPE_SECRET_KEY,
      "POST",
      "/setup_intents",
      {
        customer: user.stripe_customer_id,
        "metadata[userId]": userId,
        usage: "off_session"
      }
    );
    return c.json({
      client_secret: setupIntent.client_secret
    });
  } catch (error) {
    console.error("Update payment method error:", error?.message || "Unknown error");
    return c.json({ error: "Failed to create setup intent", details: error?.message }, 500);
  }
});
app.post("/api/stripe/webhook", async (c) => {
  const db = c.env.DB;
  if (!c.env.STRIPE_WEBHOOK_SECRET) {
    return c.json({ error: "Stripe webhook secret not configured" }, 500);
  }
  const signature = c.req.header("stripe-signature");
  if (!signature)
    return c.json({ error: "Missing stripe-signature header" }, 400);
  const rawBody = await c.req.text();
  const verified = await verifyStripeWebhookSignature(signature, rawBody, c.env.STRIPE_WEBHOOK_SECRET);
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
          await setUserPaidPlan(db, sessionUserId, resolvedPlan || "unlimited", {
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
          await setUserPaidPlan(db, user.id, resolvedPlan || fallbackPlan, {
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
            await setUserFreePlan(db, user.id);
          } else {
            const subscriptionPriceId = subscription.items?.data?.[0]?.price?.id;
            const planFromEvent = getPlanFromPriceId(c.env, subscriptionPriceId) || parsePaidPlan(subscription.metadata?.plan);
            const resolvedPlan = planFromEvent || await resolvePlanFromSubscription(c.env, subscription.id);
            const fallbackPlan = parsePaidPlan(user.plan) || "unlimited";
            await setUserPaidPlan(db, user.id, resolvedPlan || fallbackPlan, {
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
app.post("/api/credits/purchase", requireAuth, async (c) => {
  const body = await c.req.json();
  if (!body.plan)
    return c.json({ error: "Missing plan" }, 400);
  return c.json({
    message: "Use /api/stripe/create-checkout for payments",
    checkout_url: "/api/stripe/create-checkout"
  });
});
app.get("/api/courses", async (c) => {
  const courses = await c.env.DB.prepare("SELECT * FROM courses WHERE is_active = 1").all();
  return c.json({ courses: courses.results ?? [] });
});
app.get("/api/courses/:id/analysis", requireAuth, async (c) => {
  const userId = c.get("userId");
  const courseId = c.req.param("id");
  const db = c.env.DB;
  const user = await ensureMonthlyCredits(db, userId);
  if (!user)
    return c.json({ error: "Not found" }, 404);
  const entitlementGate = assertEntitled(c, user, {
    creditsNeeded: 2,
    action: "analysis"
  });
  if (entitlementGate)
    return entitlementGate;
  const shouldCharge = !isUnlimitedPlan(user);
  let chargeResult = null;
  if (shouldCharge) {
    chargeResult = await chargeCredits(db, userId, 2, "analysis_view", "Exam analysis");
    if (!chargeResult.ok && chargeResult.reason === "insufficient") {
      return insufficientCreditsResponse(c, user, 2, "analysis");
    }
    if (!chargeResult.ok) {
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
      credits_remaining: shouldCharge ? chargeResult?.creditsRemaining ?? null : null,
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
        await refundCredits(db, userId, 2, "Analysis generation failed", chargeResult.transactionId);
      } catch (refundError) {
        console.error("Analysis refund failed:", refundError);
      }
    }
    return c.json({ error: "Failed to generate analysis", details: String(error) }, 500);
  }
});
var SECTION_TO_CHAPTER = {
  "3.1": { chapterId: "integration", chapterNum: "3", chapterName: "Integration", sectionName: "Integration by Parts" },
  "3.2": { chapterId: "integration", chapterNum: "3", chapterName: "Integration", sectionName: "Trigonometric Integrals" },
  "3.3": { chapterId: "integration", chapterNum: "3", chapterName: "Integration", sectionName: "Trigonometric Substitution" },
  "3.4": { chapterId: "integration", chapterNum: "3", chapterName: "Integration", sectionName: "Partial Fractions" },
  "3.7": { chapterId: "integration", chapterNum: "3", chapterName: "Integration", sectionName: "Improper Integrals" },
  "4.1": { chapterId: "differential_equations", chapterNum: "4", chapterName: "Differential Equations", sectionName: "Directly Integrable DEs" },
  "4.2": { chapterId: "differential_equations", chapterNum: "4", chapterName: "Differential Equations", sectionName: "Separable DEs" },
  "4.5": { chapterId: "differential_equations", chapterNum: "4", chapterName: "Differential Equations", sectionName: "First-Order Linear DEs" }
};
var buildDetailedAnalysisChapters = /* @__PURE__ */ __name(async (db, courseId) => {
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
app.get("/api/courses/:id/analysis-detailed", requireAuth, async (c) => {
  const userId = c.get("userId");
  const courseId = c.req.param("id");
  const db = c.env.DB;
  const user = await ensureMonthlyCredits(db, userId);
  if (!user)
    return c.json({ error: "Not found" }, 404);
  const entitlementGate = assertEntitled(c, user, {
    creditsNeeded: 2,
    action: "analysis_detailed"
  });
  if (entitlementGate)
    return entitlementGate;
  const shouldCharge = !isUnlimitedPlan(user);
  let chargeResult = null;
  if (shouldCharge) {
    chargeResult = await chargeCredits(db, userId, 2, "analysis_detailed", "Detailed topic analysis");
    if (!chargeResult.ok && chargeResult.reason === "insufficient") {
      return insufficientCreditsResponse(c, user, 2, "analysis_detailed");
    }
    if (!chargeResult.ok) {
      return c.json({ error: "Unable to charge credits right now" }, 500);
    }
  }
  try {
    const chapters = await buildDetailedAnalysisChapters(db, courseId);
    return c.json({
      credits_deducted: shouldCharge ? 2 : 0,
      credits_remaining: shouldCharge ? chargeResult?.creditsRemaining ?? null : null,
      chapters
    });
  } catch (error) {
    console.error("Detailed analysis error:", error);
    if (shouldCharge && chargeResult && chargeResult.ok) {
      try {
        await refundCredits(db, userId, 2, "Detailed analysis generation failed", chargeResult.transactionId);
      } catch (refundError) {
        console.error("Detailed analysis refund failed:", refundError);
      }
    }
    return c.json({ error: "Failed to generate analysis", details: String(error) }, 500);
  }
});
app.get("/api/courses/:id/analysis-detailed/public", async (c) => {
  const courseId = c.req.param("id");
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
app.get("/api/courses/:id/topics/public", async (c) => {
  const courseId = c.req.param("id");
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
var TECHNIQUE_QUERY_ALIASES = {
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
var TECHNIQUE_SECTION_FALLBACK = {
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
var resolveTechniqueTokens = /* @__PURE__ */ __name((techniqueId) => Array.from(/* @__PURE__ */ new Set([techniqueId, ...TECHNIQUE_QUERY_ALIASES[techniqueId] ?? []])), "resolveTechniqueTokens");
app.get("/api/courses/:id/techniques/:techniqueId/count", async (c) => {
  const courseId = c.req.param("id");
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
app.get("/api/courses/:id/techniques/:techniqueId/practice", requireAuth, async (c) => {
  const userId = c.get("userId");
  const courseId = c.req.param("id");
  const techniqueId = c.req.param("techniqueId");
  const limit = Math.min(8, Math.max(1, Number(c.req.query("limit") ?? 4)));
  const user = await ensureMonthlyCredits(c.env.DB, userId);
  if (!user)
    return c.json({ error: "Not found" }, 404);
  const featureGate = assertFeatureAccess(c, user, "question_practice");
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
app.get("/api/courses/:id/techniques/:techniqueId/practice-preview", requireAuth, async (c) => {
  const userId = c.get("userId");
  const courseId = c.req.param("id");
  const techniqueId = c.req.param("techniqueId");
  const limit = Math.min(8, Math.max(1, Number(c.req.query("limit") ?? 4)));
  const user = await ensureMonthlyCredits(c.env.DB, userId);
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
app.get("/api/courses/:id/topics", requireAuth, async (c) => {
  const courseId = c.req.param("id");
  const topics = await c.env.DB.prepare("SELECT * FROM topics WHERE course_id = ?").bind(courseId).all();
  return c.json({ topics: topics.results ?? [] });
});
app.get("/api/courses/:courseId/topics/:topicId", requireAuth, async (c) => {
  const courseId = c.req.param("courseId");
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
  const patterns = detectPatterns(questions, totalExams);
  const questionTypes = generateQuestionTypes(topicId, patterns);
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
  const staticContent = getTopicStaticContent(topicId);
  const crossTopicLinks = await getCrossTopicLinks(db, courseId, topicId, questions);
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
app.get("/api/courses/:courseId/topics/:topicId/ibp-types", async (c) => {
  const courseId = c.req.param("courseId");
  const topicId = c.req.param("topicId");
  if (topicId !== "integration_by_parts") {
    return c.json({ error: "3-Type content only available for IBP" }, 400);
  }
  return c.json(ibp_content_default);
});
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
  questions.forEach((q) => {
    const text = q.question_text || "";
    patterns.forEach((p) => {
      if (p.regex.test(text) && p.examples.length < 2) {
        p.count++;
        p.examples.push(q.id);
      }
    });
  });
  return patterns.filter((p) => p.count > 0).map((p) => ({
    pattern_id: p.pattern_id,
    name: p.name,
    canonical_form: p.canonical_form,
    appearance_count: p.count,
    appearance_rate: Math.round(p.count / totalExams * 100) / 100,
    example_question_ids: p.examples
  })).sort((a, b) => b.appearance_count - a.appearance_count).slice(0, 5);
}
__name(detectPatterns, "detectPatterns");
function generateQuestionTypes(topicId, patterns) {
  const typeMap = {
    "integration_by_parts": [
      "Evaluate \u222B x^n e^{ax} dx using IBP",
      "Evaluate \u222B e^{ax} sin(bx) dx (cyclic IBP)",
      "Evaluate \u222B x^n ln(x) dx with u = ln(x)"
    ],
    "trig_integrals": [
      "Evaluate \u222B sin^n(x) cos^m(x) dx",
      "Evaluate \u222B tan^n(x) sec^m(x) dx",
      "Use trig identities to simplify and integrate"
    ],
    "trig_substitution": [
      "Evaluate \u222B involving \u221A(a\xB2 - x\xB2) using x = a sin(\u03B8)",
      "Evaluate \u222B involving \u221A(a\xB2 + x\xB2) using x = a tan(\u03B8)",
      "Evaluate \u222B involving \u221A(x\xB2 - a\xB2) using x = a sec(\u03B8)"
    ],
    "partial_fractions": [
      "Decompose and integrate rational function P(x)/Q(x)",
      "Evaluate \u222B with repeated linear factors",
      "Evaluate \u222B with irreducible quadratic factors"
    ],
    "improper_integrals": [
      "Evaluate integral with infinite bound",
      "Evaluate integral with discontinuity",
      "Determine convergence using comparison test"
    ],
    "sequences": [
      "Find limit of sequence a_n",
      "Determine if sequence is monotonic",
      "Find recursive formula"
    ],
    "series_convergence": [
      "Determine convergence using ratio test",
      "Determine convergence using root test",
      "Apply comparison test for convergence"
    ],
    "power_series": [
      "Find radius of convergence",
      "Find interval of convergence",
      "Represent function as power series"
    ],
    "taylor_series": [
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
  return typeMap[topicId] || patterns.map((p) => p.name) || defaults;
}
__name(generateQuestionTypes, "generateQuestionTypes");
function getTopicStaticContent(topicId) {
  const contentMap = {
    "integration_by_parts": {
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
    "trig_integrals": {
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
    "trig_substitution": {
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
    "partial_fractions": {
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
    "improper_integrals": {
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
    "directly_integrable_de": {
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
    "separable_de": {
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
    "first_order_linear_de": {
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
  return contentMap[topicId] || {
    description: `Study guide for ${topicId}.`,
    pitfalls: ["Practice common error patterns", "Check your algebra carefully"],
    study_strategy: ["Review fundamental concepts", "Practice with past exam questions"],
    confidence_checklist: ["Can solve basic problems", "Can handle exam-level difficulty"]
  };
}
__name(getTopicStaticContent, "getTopicStaticContent");
async function getCrossTopicLinks(db, courseId, topicId, questions) {
  if (questions.length === 0)
    return [];
  const examIds = [...new Set(questions.map((q) => q.exam_id).filter(Boolean))];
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
  const results = coappearing.results ?? [];
  return results.map((r) => ({
    topic_id: r.topic_id,
    coappear_rate: Math.round(r.coappear_count / examIds.length * 100) / 100
  })).sort((a, b) => b.coappear_rate - a.coappear_rate).slice(0, 5);
}
__name(getCrossTopicLinks, "getCrossTopicLinks");
app.post("/api/questions/bundle", requireAuth, async (c) => {
  const body = await json(c);
  const count = body.count ?? 3;
  if (!body.course_id)
    return c.json({ error: "Missing course_id" }, 400);
  const userId = c.get("userId");
  const user = await ensureMonthlyCredits(c.env.DB, userId);
  if (!user)
    return c.json({ error: "Not found" }, 404);
  const entitlementGate = assertEntitled(c, user, {
    feature: "question_bundle",
    creditsNeeded: 1,
    action: "question_bundle"
  });
  if (entitlementGate)
    return entitlementGate;
  const query = body.topic_id ? "SELECT q.*, t.name as topic_name FROM exam_questions q LEFT JOIN topics t ON q.topic_id = t.id WHERE q.course_id = ? AND q.topic_id = ? LIMIT ?" : "SELECT q.*, t.name as topic_name FROM exam_questions q LEFT JOIN topics t ON q.topic_id = t.id WHERE q.course_id = ? LIMIT ?";
  const stmt = body.topic_id ? c.env.DB.prepare(query).bind(body.course_id, body.topic_id, count) : c.env.DB.prepare(query).bind(body.course_id, count);
  const results = await stmt.all();
  let creditsRemaining = null;
  if (!isUnlimitedPlan(user)) {
    const chargeResult = await chargeCredits(c.env.DB, userId, 1, "question_view", "Topic bundle");
    if (!chargeResult.ok && chargeResult.reason === "insufficient") {
      return insufficientCreditsResponse(c, user, 1, "question_bundle");
    }
    if (!chargeResult.ok) {
      return c.json({ error: "Unable to charge credits right now" }, 500);
    }
    creditsRemaining = chargeResult.creditsRemaining;
  }
  return c.json({ questions: results.results ?? [], credits_remaining: creditsRemaining });
});
app.post("/api/questions/practice", requireAuth, async (c) => {
  const body = await json(c);
  const count = body.count ?? 3;
  if (!body.course_id)
    return c.json({ error: "Missing course_id" }, 400);
  const userId = c.get("userId");
  const user = await ensureMonthlyCredits(c.env.DB, userId);
  if (!user)
    return c.json({ error: "Not found" }, 404);
  const entitlementGate = assertEntitled(c, user, {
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
    `).bind(body.course_id, `%"${body.technique}"%`, count);
    results = await stmt.all();
  } else if (body.topic_ids && body.topic_ids.length > 0) {
    const placeholders = body.topic_ids.map(() => "?").join(",");
    const stmt = c.env.DB.prepare(
      `SELECT q.*, t.name as topic_name FROM exam_questions q LEFT JOIN topics t ON q.topic_id = t.id WHERE q.course_id = ? AND q.topic_id IN (${placeholders}) ORDER BY RANDOM() LIMIT ?`
    ).bind(body.course_id, ...body.topic_ids, count);
    results = await stmt.all();
  } else {
    results = await c.env.DB.prepare("SELECT q.*, t.name as topic_name FROM exam_questions q LEFT JOIN topics t ON q.topic_id = t.id WHERE q.course_id = ? ORDER BY RANDOM() LIMIT ?").bind(body.course_id, count).all();
  }
  let creditsRemaining = null;
  if (!isUnlimitedPlan(user)) {
    const chargeResult = await chargeCredits(c.env.DB, userId, count, "question_view", "Practice questions");
    if (!chargeResult.ok && chargeResult.reason === "insufficient") {
      return insufficientCreditsResponse(c, user, count, "question_practice");
    }
    if (!chargeResult.ok) {
      return c.json({ error: "Unable to charge credits right now" }, 500);
    }
    creditsRemaining = chargeResult.creditsRemaining;
  }
  return c.json({ questions: results.results ?? [], credits_remaining: creditsRemaining });
});
app.get("/api/questions", requireAuth, async (c) => {
  const userId = c.get("userId");
  const user = await ensureMonthlyCredits(c.env.DB, userId);
  if (!user)
    return c.json({ error: "Not found" }, 404);
  const featureGate = assertFeatureAccess(c, user, "question_library");
  if (featureGate)
    return featureGate;
  const courseId = c.req.query("course_id");
  const topicId = c.req.query("topic_id");
  const examId = c.req.query("exam_id");
  const limit = Number(c.req.query("limit") ?? 20);
  if (!courseId)
    return c.json({ error: "Missing course_id" }, 400);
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
app.get("/api/questions/:id", requireAuth, async (c) => {
  const userId = c.get("userId");
  const user = await ensureMonthlyCredits(c.env.DB, userId);
  if (!user)
    return c.json({ error: "Not found" }, 404);
  const featureGate = assertFeatureAccess(c, user, "question_library");
  if (featureGate)
    return featureGate;
  const q = await c.env.DB.prepare("SELECT q.*, t.name as topic_name FROM exam_questions q LEFT JOIN topics t ON q.topic_id = t.id WHERE q.id = ?").bind(c.req.param("id")).first();
  if (!q)
    return c.json({ error: "Not found" }, 404);
  return c.json({ question: q });
});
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
app.get("/api/midterm/presets", async (c) => {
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
app.post("/api/midterm/generate", requireAuth, async (c) => {
  const body = await json(c);
  const courseId = normalizeCourseId(body.course_id);
  const config = body.config;
  const templateId = (typeof config?.id === "string" && config.id.length > 0 ? config.id : null) || (typeof body.difficulty === "string" && body.difficulty.length > 0 ? body.difficulty : "custom");
  const creditCost = resolveMidtermCreditCost(templateId);
  let questionCount = resolveMidtermQuestionCount(templateId, config?.questionCount);
  const userId = c.get("userId");
  const user = await ensureMonthlyCredits(c.env.DB, userId);
  if (!user)
    return c.json({ error: "Not found" }, 404);
  await ensureUserMidtermsTable(c.env.DB);
  const featureRequirement = getMidtermFeatureRequirement(config, templateId);
  const entitlementGate = assertEntitled(c, user, {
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
    const now = nowTs();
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
    const midtermId2 = generateId();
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
    if (!isUnlimitedPlan(user)) {
      const chargeResult = await chargeCredits(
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
        return insufficientCreditsResponse(c, user, creditCost, "midterm_generate");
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
  if (!isUnlimitedPlan(user)) {
    const chargeResult = await chargeCredits(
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
      return insufficientCreditsResponse(c, user, creditCost, "midterm_generate");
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
    credits_remaining: isUnlimitedPlan(user) ? null : creditsRemaining
  });
});
app.get("/api/midterm/saved", requireAuth, async (c) => {
  const userId = c.get("userId");
  const courseId = normalizeCourseId(c.req.query("course_id") || "calc2");
  const status = c.req.query("status") || "in_progress";
  const limit = Math.min(50, Math.max(1, Number(c.req.query("limit") || 20)));
  try {
    await ensureUserMidtermsTable(c.env.DB);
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
app.get("/api/midterm/:id", requireAuth, async (c) => {
  const userId = c.get("userId");
  const midtermId = c.req.param("id");
  try {
    await ensureUserMidtermsTable(c.env.DB);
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
app.post("/api/midterm/:id/progress", requireAuth, async (c) => {
  const userId = c.get("userId");
  const midtermId = c.req.param("id");
  const body = await json(c);
  try {
    await ensureUserMidtermsTable(c.env.DB);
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
        params.push(nowTs());
      }
    }
    updates.push("updated_at = ?");
    params.push(nowTs());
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
app.post("/api/midterm/:id/delete", requireAuth, async (c) => {
  const userId = c.get("userId");
  const midtermId = c.req.param("id");
  try {
    await ensureUserMidtermsTable(c.env.DB);
    await c.env.DB.prepare(
      `DELETE FROM user_midterms WHERE id = ? AND user_id = ?`
    ).bind(midtermId, userId).run();
    return c.json({ success: true });
  } catch (error) {
    console.error("Failed to delete midterm", error);
    return c.json({ error: "Unable to delete midterm" }, 500);
  }
});
app.get("/api/featured-question", async (c) => {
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
app.post("/api/contact", async (c) => {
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
app.get("/api/courses/:id/exams", requireAuth, async (c) => {
  const courseId = c.req.param("id");
  const exams = await c.env.DB.prepare(`
    SELECT e.*, COUNT(q.id) as question_count
    FROM exams e
    LEFT JOIN exam_questions q ON e.id = q.exam_id
    WHERE e.course_id = ?
      AND (e.exam_type IS NULL OR e.exam_type != 'Practice')
    GROUP BY e.id
    HAVING COUNT(q.id) > 0
    ORDER BY e.year DESC, e.exam_type ASC
  `).bind(courseId).all();
  return c.json({ exams: exams.results ?? [] });
});
app.get("/api/exams/:examId/questions", requireAuth, async (c) => {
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
app.get("/api/courses/:id/stats", requireAuth, async (c) => {
  const courseId = c.req.param("id");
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
app.get("/api/courses/:id/questions", requireAuth, async (c) => {
  const userId = c.get("userId");
  const user = await ensureMonthlyCredits(c.env.DB, userId);
  if (!user)
    return c.json({ error: "Not found" }, 404);
  const featureGate = assertFeatureAccess(c, user, "question_library");
  if (featureGate)
    return featureGate;
  const courseId = c.req.param("id");
  const limit = Number(c.req.query("limit") ?? 50);
  const results = await c.env.DB.prepare(
    "SELECT q.*, t.name as topic_name FROM exam_questions q LEFT JOIN topics t ON q.topic_id = t.id WHERE q.course_id = ? LIMIT ?"
  ).bind(courseId, limit).all();
  return c.json({ questions: results.results ?? [] });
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

// .wrangler/tmp/bundle-e5SCRp/middleware-insertion-facade.js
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

// .wrangler/tmp/bundle-e5SCRp/middleware-loader.entry.ts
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
