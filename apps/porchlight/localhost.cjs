// Some PCs resolve "localhost" to ::1 first, but Remotion's render server listens on 127.0.0.1 only, so fetching
// music.wav fails with "ECONNREFUSED ::1:3000". render.sh preloads this: "localhost" means 127.0.0.1, nothing else changes.
const dns = require("node:dns");
const real = dns.lookup;
dns.lookup = function (host, options, done) {
  return real.call(this, host === "localhost" ? "127.0.0.1" : host, options, done);
};
