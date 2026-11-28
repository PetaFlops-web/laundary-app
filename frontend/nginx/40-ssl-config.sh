set -eu

DOMAIN_VALUE="${DOMAIN:-localhost}"

case "$DOMAIN_VALUE" in
  *[!a-zA-Z0-9.-]*)
    echo "40-ssl-config: DOMAIN tidak valid ('$DOMAIN_VALUE'), fallback ke HTTP." >&2
    DOMAIN_VALUE="localhost"
    ;;
esac

CERT_DIR="/etc/letsencrypt/live/${DOMAIN_VALUE}"
FULLCHAIN="${CERT_DIR}/fullchain.pem"
PRIVKEY="${CERT_DIR}/privkey.pem"

if [ "$DOMAIN_VALUE" != "localhost" ] && [ -f "$FULLCHAIN" ] && [ -f "$PRIVKEY" ]; then
  echo "40-ssl-config: Sertifikat SSL ditemukan untuk '${DOMAIN_VALUE}', mengaktifkan HTTPS (:443)."
  sed "s|__DOMAIN__|${DOMAIN_VALUE}|g" /etc/nginx/templates-ssl/https-enabled.conf.template \
    > /etc/nginx/conf.d/default.conf
else
  echo "40-ssl-config: Sertifikat SSL belum tersedia untuk '${DOMAIN_VALUE}', melayani mode HTTP (:80) dengan webroot ACME."
  cp /etc/nginx/templates-ssl/http-only.conf /etc/nginx/conf.d/default.conf
fi

(
  while :; do
    sleep 21600
    nginx -s reload >/dev/null 2>&1 || true
  done
) </dev/null >/dev/null 2>&1 &
