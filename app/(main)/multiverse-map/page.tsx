import type { Metadata } from "next";
import { PageHeader } from "@/components/sections/page-header";
import {
  MultiverseMap,
  type MapAnomaly,
  type MapCity,
  type MapEntity,
  type MapGateway,
  type MapStation,
  type MapTradeLane,
  type MapUniverse,
  type MapVessel,
} from "@/components/map/multiverse-map";
import { anomalies, cities, entities, gateways, getRecord, stations, universes, vessels } from "@/lib/data";
import { tradeRoutes } from "@/lib/data/trade";

export const metadata: Metadata = {
  title: "Continuum Navigator | Multiverse Map",
  description:
    "The I.E.A. Continuum Navigator: an interactive holographic intelligence interface for catalogued universes, gateways, anomalies, entities and dimensional pathways.",
};

/** Resolve a city/station/vessel location string to a universe ID. */
function resolveUniverseId(location: string): string | undefined {
  const direct = location.match(/UNI-\d{3}/);
  if (direct) return direct[0];
  const city = location.match(/CITY-\d{3}/);
  if (city) return cities.find((entry) => entry.id === city[0])?.universeId;
  const station = location.match(/STA-\d{3}/);
  if (station) {
    const stationRecord = stations.find((entry) => entry.id === station[0]);
    if (!stationRecord) return undefined;
    return stationRecord.locationId.startsWith("UNI-")
      ? stationRecord.locationId
      : cities.find((entry) => entry.id === stationRecord.locationId)?.universeId;
  }
  return undefined;
}

export default function MultiverseMapPage() {
  const mapUniverses: MapUniverse[] = universes.map((universe) => ({
    id: universe.id,
    slug: universe.slug,
    name: universe.name,
    classification: universe.classification,
    status: universe.status,
    summary: universe.summary,
    threat: universe.threat,
    coordinates: universe.coordinates,
    civilizations: universe.civilizations.map((id) => getRecord(id)?.record.name ?? id),
    galaxies: universe.galaxyIds.map((id) => getRecord(id)?.record.name ?? id),
    anomalies: universe.anomalies.flatMap((id) => {
      const record = getRecord(id)?.record;
      if (!record) return [];
      return [{ id: record.id, name: record.name, category: "category" in record ? record.category : "ANOMALY" }];
    }),
    gateways: gateways
      .filter((gateway) => gateway.originUniverseId === universe.id || gateway.destinationUniverseId === universe.id)
      .map((gateway) => {
        const otherId = gateway.originUniverseId === universe.id ? gateway.destinationUniverseId : gateway.originUniverseId;
        return {
          id: gateway.id,
          slug: gateway.slug,
          name: gateway.name,
          status: gateway.travelStatus,
          otherName: getRecord(otherId)?.record.name ?? "Unknown",
        };
      }),
  }));

  const mapGateways: MapGateway[] = gateways.map((gateway) => ({
    id: gateway.id,
    slug: gateway.slug,
    name: gateway.name,
    status: gateway.travelStatus,
    originId: gateway.originUniverseId,
    destinationId: gateway.destinationUniverseId,
  }));

  const mapAnomalies: MapAnomaly[] = anomalies.map((anomaly) => {
    const universeRelation = anomaly.relations.find((relation) => relation.type === "universe");
    return {
      id: anomaly.id,
      slug: anomaly.slug,
      name: anomaly.name,
      category: anomaly.category,
      risk: anomaly.risk,
      universeId: universeRelation?.id ?? "UNI-001",
    };
  });

  const mapEntities: MapEntity[] = entities.map((entity) => {
    const universeRelation = entity.relations.find((relation) => relation.type === "universe");
    return {
      id: entity.id,
      slug: entity.slug,
      name: entity.name,
      entityClass: entity.entityClass,
      threat: entity.threat,
      status: entity.status,
      universeId: universeRelation?.id,
      containment: entity.containment,
    };
  });

  const mapCities: MapCity[] = cities.map((city) => ({
    id: city.id,
    slug: city.slug,
    name: city.name,
    universeId: city.universeId,
    locationType: city.locationType,
  }));

  const mapStations: MapStation[] = stations.flatMap((station) => {
    const universeId = station.locationId.startsWith("UNI-")
      ? station.locationId
      : cities.find((city) => city.id === station.locationId)?.universeId;
    if (!universeId) return [];
    return [{ id: station.id, slug: station.slug, name: station.name, universeId, stationClass: station.stationClass }];
  });

  const mapVessels: MapVessel[] = vessels.flatMap((vessel) => {
    const universeId = resolveUniverseId(vessel.currentLocation);
    if (!universeId) return [];
    return [{ id: vessel.id, slug: vessel.slug, name: vessel.name, universeId, shipClass: vessel.shipClass }];
  });

  const mapTradeLanes: MapTradeLane[] = tradeRoutes.flatMap((route) => {
    const from = cities.find((city) => city.id === route.fromCityId);
    const to = cities.find((city) => city.id === route.toCityId);
    if (!from || !to) return [];
    return [
      {
        id: route.id,
        name: route.name,
        fromUniverseId: from.universeId,
        toUniverseId: to.universeId,
        status: route.status,
      },
    ];
  });

  return (
    <div className="mx-auto max-w-[1680px] px-[var(--gutter)] pt-8 pb-12">
      <PageHeader
        section="Multiverse Map"
        eyebrow="I.E.A. / Continuum navigation system"
        title="Continuum Navigator"
        description="Live holographic intelligence view of catalogued realities, gateway pathways, anomaly signatures and registered entities. Select a node to inspect its record. All positions are schematic; distances between realities are not meaningful in baseline units."
        classification="RESTRICTED"
        meta="I.E.A. CONTINUUM NAVIGATOR A� v4.0 A� CYCLE 09 / 2857"
      />
      <div className="mt-8">
        <MultiverseMap
          universes={mapUniverses}
          gateways={mapGateways}
          anomalies={mapAnomalies}
          entities={mapEntities}
          cities={mapCities}
          stations={mapStations}
          vessels={mapVessels}
          tradeLanes={mapTradeLanes}
        />
      </div>
      <p className="mt-5 max-w-3xl border-l border-cyan/35 pl-4 font-display text-[0.56rem] leading-relaxed tracking-[0.16em] uppercase text-dim">
        Schematic projection only. Registry data is sourced from I.E.A. archive records. Overlay layers are archival annotations, not live tracking. Restricted records remain subject to access control.
      </p>
    </div>
  );
}
