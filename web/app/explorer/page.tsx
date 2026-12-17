import BipBip from "../BipBip";

export default async function Explorer({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; carte?: string; favoris?: string }>;
}) {
  const { q, carte, favoris } = await searchParams;
  return (
    <BipBip
      key={JSON.stringify([q, carte, favoris])}
      term={typeof q === "string" ? q : ""}
      map={carte === "1"}
      favs={favoris === "1"}
    />
  );
}
