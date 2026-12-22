// Şehir ve ilçe listeleri Türk alfabesine göre sıralanır (Ç, İ, Ş gibi harfler doğru yerde durur).
export function sortByName<T extends { name: string }>(items: T[]): T[] {
    return [...items].sort((a, b) => a.name.localeCompare(b.name, "tr"));
}
