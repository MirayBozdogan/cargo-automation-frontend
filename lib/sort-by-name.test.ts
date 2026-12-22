import { expect, test } from "vitest";
import { sortByName } from "./sort-by-name";

test("adları Türk alfabesine göre sıralar ve gelen listeyi değiştirmez", () => {
    const cities = ["Zonguldak", "İzmir", "Şanlıurfa", "Iğdır", "Çorum", "Sivas", "Ankara", "Isparta", "Denizli"].map(name => ({ name }));

    expect(sortByName(cities).map(city => city.name)).toEqual([
        "Ankara", "Çorum", "Denizli", "Iğdır", "Isparta", "İzmir", "Sivas", "Şanlıurfa", "Zonguldak",
    ]);
    expect(cities[0].name).toBe("Zonguldak");
});
