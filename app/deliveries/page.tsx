import type { Metadata } from "next";
import ShipmentOperations from "../components/ShipmentOperations";

export const metadata: Metadata = { title: "Dağıtımdakiler" };

export default function DeliveriesPage() {
    return <ShipmentOperations fixedStatus="OUT_FOR_DELIVERY" title="Dağıtımdaki Gönderiler" />;
}
