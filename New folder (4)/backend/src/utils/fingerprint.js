const crypto = require('crypto')
const useragent = require('useragent')

// multi-factor fingerprint: IP + user agent + client-provided device info
function buildFingerprint(req, clientDeviceInfo = {}) {
  const ip =
    req.headers['x-forwarded-for']?.split(',')[0]?.trim() ||
    req.connection.remoteAddress ||
    ''

  const uaString = req.headers['user-agent'] || ''
  const ua = useragent.parse(uaString)

  const data = {
    ip: ip,
    uaFamily: ua.family,
    os: ua.os?.toString(),
    device: ua.device?.toString(),
    clientDeviceInfo
  }

  const raw = JSON.stringify(data)
  const hash = crypto.createHash('sha256').update(raw).digest('hex')

  return { fingerprint: hash, ip, ua: uaString }
}

module.exports = { buildFingerprint }
