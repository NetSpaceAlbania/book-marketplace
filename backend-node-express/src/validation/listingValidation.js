export function fields(body) {
  const { title, description, price } = body ?? {};
  if (
    typeof title !== "string" ||
    !title.trim() ||
    title.trim().length > 100 ||
    typeof description !== "string" ||
    !description.trim() ||
    description.trim().length > 1000 ||
    !["number", "string"].includes(typeof price) ||
    !/^\d{1,8}$/.test(price)
  )
    return null;
  return {
    title: title.trim(),
    description: description.trim(),
    price: Number(price),
  };
}
