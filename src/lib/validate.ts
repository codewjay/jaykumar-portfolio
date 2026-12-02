/**
 * Link fields render as <a href> on the public site, so only http(s) URLs are accepted —
 * a `javascript:` or `data:` value would otherwise run in visitors' browsers.
 */
export const httpUrl = (value: unknown) => {
  if (value === null || value === undefined || value === '') return true
  return (typeof value === 'string' && /^https?:\/\/[^\s]+$/i.test(value.trim())) || 'Use a full link starting with https://'
}
