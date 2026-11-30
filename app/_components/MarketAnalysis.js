import MarketList from "@/app/_components/MarketList";
import MarketMapLoader from "@/app/_components/MarketMapLoader";

import { extractMarketData, fetchMandiRecords } from "@/utils/market";

import { auth } from "../_lib/auth";
import { getFarmerById } from "../_services/apiFarmers.mjs";

export default async function MarketAnalysisPage({ searchParams }) {
  const params = await searchParams;

  // Get authenticated farmer
  const session = await auth();
  const farmerId = session?.user?.farmerId;

  if (!farmerId) {
    return <p>Please log in to continue.</p>;
  }

  // Query parameters
  const district = params?.location || "Ludhiana";
  const crop = params?.crop || "Apple";

  let data = extractMarketData([]);
  let error = null;

  try {
    // Fetch farmer details
    const farmer = await getFarmerById(farmerId);

    const state = farmer?.state || "Punjab";

    // Fetch mandi records
    const records = await fetchMandiRecords({
      crop,
      state,
      district,
    });

    // Transform records for map and list
    data = extractMarketData(records);
  } catch (err) {
    console.error("Market Analysis Error:", err);
    error = "Couldn't load market data. Please try again.";
  }

  return (
    <main className="h-[400px] bg-[#f4f7f5]">
      <div className="mx-auto h-full max-w-6xl rounded-2xl bg-white shadow-sm">
        {error && (
          <p
            role="alert"
            className="rounded-lg bg-red-50 p-3 text-sm text-red-700"
          >
            {error}
          </p>
        )}

        <div className="grid h-full gap-6 lg:grid-cols-[1fr_340px]">
          {/* Map */}
          <div className="h-[400px] overflow-hidden rounded-2xl border border-gray-100">
            {data?.mapMarkers ? (
              <MarketMapLoader markers={data.mapMarkers} user={data?.user} />
            ) : (
              <div className="h-full flex items-center justify-center">
                <p className="text-gray-500">Map data unavailable.</p>
              </div>
            )}
          </div>

          {/* Market list */}
          <MarketList items={data?.listItems || []} />
        </div>
      </div>
    </main>
  );
}
