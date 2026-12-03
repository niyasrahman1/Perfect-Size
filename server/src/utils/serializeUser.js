export function serializeUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    gender: user.gender ?? null,
    height: user.height ?? null,
    weight: user.weight ?? null,
    chest: user.chest ?? null,
    waist: user.waist ?? null,
    hip: user.hip ?? null,
  };
}
