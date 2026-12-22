export const page = JSON.parse(document.getElementById("page").textContent);
// Fragments keep account tokens out of HTTP requests and access logs.
const accountPaths = {
  activate: "/activate",
  confirm: "/resetpassword/confirm",
  email: "/email/reset/confirm",
};
if (Object.hasOwn(accountPaths, page.screen)) {
  const match = location.hash.match(/^#([\w-]+)\/([\w-]+)$/);
  if (match && !page.uid) [, page.uid, page.token] = match;
  if (page.uid) history.replaceState(null, "", accountPaths[page.screen]);
}
export async function request(path, body, method = "POST") {
  const response = await fetch(path, {
    method,
    headers: { "X-CSRFToken": page.csrf },
    body,
  });
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const reason = Object.values(data || {})
      .flat()
      .find((value) => typeof value === "string");
    throw new Error(
      response.status === 429
        ? "Shumë kërkesa. Provo përsëri më vonë."
        : reason || "Kërkesa dështoi. Rifresko faqen dhe provo përsëri.",
    );
  }
  return data;
}
