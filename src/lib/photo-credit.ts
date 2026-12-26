/**
 * The credit line under a picture: "Photo: Jane Doe". Pictures made with AI
 * carry a credit such as "AI illustration" and must not be called photos.
 */
export function photoCredit(credit: string): string {
  return /^AI\b/.test(credit) ? credit : `Photo: ${credit}`;
}
