import mascotPoint from "@brand/maskotlar/elleIsaretEtme-web.png";
import { Card } from "@ohhike/ui";
import { isRouteErrorResponse, Link, useRouteError } from "react-router-dom";

export function RouteErrorPage({ notFound = false }: { notFound?: boolean }) {
  const routeError = useRouteError();
  const isNotFound = notFound || (isRouteErrorResponse(routeError) && routeError.status === 404);

  return (
    <main className="route-error" id="main-content">
      <Card className="route-error__card">
        <img alt="" src={mascotPoint} />
        <span className="route-error__code">{isNotFound ? "404" : "Ekran hatası"}</span>
        <h1>{isNotFound ? "Bu sayfayı bulamadık." : "Bu ekranı açamadık."}</h1>
        <p>
          {isNotFound
            ? "Bağlantı değişmiş olabilir. Uygulamanın ana alanına dönebilirsin."
            : "Sayfayı yenileyebilir veya ana alana güvenle dönebilirsin."}
        </p>
        <Link className="oh-button" data-size="md" data-variant="primary" to="/">
          Bugün alanına dön
        </Link>
      </Card>
    </main>
  );
}
