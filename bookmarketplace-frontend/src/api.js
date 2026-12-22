export const page = JSON.parse(document.getElementById("page").textContent);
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
