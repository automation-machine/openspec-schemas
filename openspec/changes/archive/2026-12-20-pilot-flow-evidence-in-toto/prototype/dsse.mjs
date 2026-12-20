// DSSE v1.0 envelope for in-toto statements, written from the protocol specification
// (secure-systems-lab/dsse, protocol.md 1.0.2): SIGNATURE = Sign(PAE(UTF8(payloadType), body)).
// Signing is Ed25519 through node:crypto. The keyid only narrows which keys to try; it is never trusted.
import crypto from 'node:crypto';

export const payloadType = 'application/vnd.in-toto+json';

// PAE(type, body) = "DSSEv1" SP LEN(type) SP type SP LEN(body) SP body
export function pae(type, body) {
  const t = Buffer.from(type, 'utf8');
  return Buffer.concat([Buffer.from(`DSSEv1 ${t.length} `), t, Buffer.from(` ${body.length} `), body]);
}

export const keyid = publicKey => crypto.createHash('sha256').update(publicKey.export({type: 'spki', format: 'der'})).digest('hex');

export function sign(statement, privateKey) {
  const body = Buffer.from(JSON.stringify(statement), 'utf8');
  const signature = crypto.sign(null, pae(payloadType, body), privateKey);
  return {payloadType, payload: body.toString('base64'), signatures: [{keyid: keyid(crypto.createPublicKey(privateKey)), sig: signature.toString('base64')}]};
}

// Returns the statement when one signature verifies with one of the trusted keys, otherwise throws.
export function verify(envelope, trustedKeys) {
  if (envelope?.payloadType !== payloadType) throw Error(`unexpected payloadType ${JSON.stringify(envelope?.payloadType)}`);
  if (!Array.isArray(envelope.signatures) || !envelope.signatures.length) throw Error('no signature');
  const body = Buffer.from(envelope.payload, 'base64');
  const message = pae(envelope.payloadType, body);
  const candidates = envelope.signatures.flatMap(s => {
    const hinted = trustedKeys[s.keyid];
    const keys = hinted ? [hinted, ...Object.values(trustedKeys).filter(k => k !== hinted)] : Object.values(trustedKeys);
    return keys.map(k => [k, s]);
  });
  if (!candidates.some(([key, s]) => crypto.verify(null, message, key, Buffer.from(s.sig, 'base64')))) throw Error('the signature does not verify');
  return JSON.parse(body.toString('utf8'));
}

// The example in the protocol specification.
export function selfTest() {
  const got = pae('http://example.com/HelloWorld', Buffer.from('hello world')).toString();
  const want = 'DSSEv1 29 http://example.com/HelloWorld 11 hello world';
  if (got !== want) throw Error(`PAE differs from the specification: ${got}`);
  return got;
}
