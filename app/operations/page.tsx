import type { Metadata } from "next";
import ShipmentOperations from "../components/ShipmentOperations";

export const metadata: Metadata = { title: "Gönderi operasyonları" };

export default function OperationsPage() {
    return <ShipmentOperations />;
}
