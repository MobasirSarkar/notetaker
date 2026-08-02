function bufferToBase64(buf: Uint8Array) {
  return btoa(String.fromCharCode(...buf));
}
function base64ToBuffer(b64: string) {
  return Uint8Array.from(atob(b64), c => c.charCodeAt(0)).buffer;
}

export async function encryptConfig(password: string, data: any) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const keyMaterial = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), { name: "PBKDF2" }, false, ["deriveKey"]);
  const key = await crypto.subtle.deriveKey(
    { name: "PBKDF2", salt, iterations: 100000, hash: "SHA-256" },
    keyMaterial,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt"]
  );
  
  const encrypted = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, new TextEncoder().encode(JSON.stringify(data)));
  
  const payload = new Uint8Array(salt.byteLength + iv.byteLength + encrypted.byteLength);
  payload.set(salt, 0);
  payload.set(iv, salt.byteLength);
  payload.set(new Uint8Array(encrypted), salt.byteLength + iv.byteLength);
  
  return bufferToBase64(new Uint8Array(payload.buffer));
}

export async function decryptConfig(password: string, b64: string) {
  try {
    const payload = new Uint8Array(base64ToBuffer(b64));
    const salt = payload.slice(0, 16);
    const iv = payload.slice(16, 28);
    const encrypted = payload.slice(28);
    
    const keyMaterial = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), { name: "PBKDF2" }, false, ["deriveKey"]);
    const key = await crypto.subtle.deriveKey(
      { name: "PBKDF2", salt, iterations: 100000, hash: "SHA-256" },
      keyMaterial,
      { name: "AES-GCM", length: 256 },
      false,
      ["decrypt"]
    );
    
    const decrypted = await crypto.subtle.decrypt({ name: "AES-GCM", iv }, key, encrypted);
    return JSON.parse(new TextDecoder().decode(decrypted));
  } catch (e) {
    throw new Error("Invalid Master Password or corrupted data");
  }
}
