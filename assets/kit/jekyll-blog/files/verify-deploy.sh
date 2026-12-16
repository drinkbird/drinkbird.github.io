# 1. Cert valid? Look at the issuer, dates, and subject.
#    The output shows the chain; the leaf cert should be issued by "Let's Encrypt".
curl -vI https://example.com 2>&1 | grep -E "subject:|issuer:|expire date:"

# 2. HTTP → HTTPS redirect working?
#    Expect HTTP/1.1 301 Moved Permanently and a Location: https://...
curl -sI http://example.com | head -5

# 3. Non-canonical → canonical redirect working?
#    If example.com is canonical, www should 301 to it (and vice versa).
curl -sI https://www.example.com | head -5

# 4. Any HSTS header? Empty output means none.
curl -sI https://example.com | grep -i strict-transport-security
