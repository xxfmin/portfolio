import { PreloadPoster } from "@/components/ui/PreloadPoster";
import { StaggeredContainer } from "@/components/ui/StaggeredContainer";

import Link from "next/link";
import { Link as LinkIcon } from "lucide-react";
import Image from "next/image";

export default function MiraiArcade() {
  return (
    <StaggeredContainer className="space-y-8">
      <div className="flex justify-between items-center">
        <Link
          href="/"
          className="group nav-link"
        >
          <span className="mr-1">&larr;</span>
          <span className="underline decoration-transparent group-hover:decoration-current transition-colors duration-150">
            Back
          </span>
        </Link>
      </div>

      <div className="space-y-16 sm:space-y-20 text-secondary">
        <div className="space-y-4">
          <h1 className="text-lg sm:text-xl font-semibold text-foreground flex items-center">
            <Image
              src="/icons/mirai.webp"
              alt="Mirai Arcade"
              width={80}
              height={42}
              className="relative inline-block h-8 w-auto invert pr-0.5"
            />
            &apos;s Inventory Management System
          </h1>
          <p className="body-text">
            An event-driven system that centralizes inventory tracking, handles
            restock planning, and sends real-time alerts.
          </p>
          <p className="body-text">
            Instead of reacting to stockouts after they happen, the system
            forecasts demand ahead of time so staff can restock before it
            becomes a problem. With every inventory change, forecasts improve,
            ensuring accurate predictions and actionable suggestions.
          </p>
          <p className="body-text">
            Finalist at the UCF Senior Design showcase. I was the product
            manager for our four-person team and responsible for the entire
            design of the backend.
          </p>
          <div className="relative flex-1 overflow-hidden rounded space-y-2">
            <div className="relative overflow-hidden rounded-xl aspect-video">
              <PreloadPoster src="/projects/mirai/demo-poster.jpg" />
              <video
                src="/projects/mirai/demo.mp4"
                poster="/projects/mirai/demo-poster.jpg"
                width={1280}
                height={720}
                controls
                playsInline
                preload="none"
                className="w-full h-auto block"
              />
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <h2 className="section-title">The Client</h2>
          <div className="relative overflow-hidden rounded-xl">
            <Image
              src="/projects/mirai/about.webp"
              alt="Mirai Arcade"
              width={1200}
              height={800}
              className="w-full h-auto block"
            />
          </div>
          <p className="body-text">
            <Link
              href="https://www.miraiarcade.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-link"
            >
              Mirai Arcade
            </Link>{" "}
            is a Japanese claw-cade located in Waterford Lakes, Orlando. The
            store operates over 80 claw machines where customers can win prizes
            like plushies, blind boxes, figurines, and trading cards.
          </p>
          <p className="body-text">
            What makes their inventory management particularly challenging is
            the scale: they track over 1,200 unique products across 11 different
            storage location types{" "}
            <span className="text-muted/60">
              (racks, cabinets, boxes/bins, the claw machines themselves, etc)
            </span>
            . With more than 20 employees making hundreds of inventory updates
            daily and products sourced from multiple international suppliers,
            keeping accurate stock information is critical.
          </p>
          <p className="body-text">
            Employees used an internal tool accessible on phones and computers
            to make inventory updates, but their previous system wasn&apos;t
            designed to handle this complexity.
          </p>
        </div>

        <div className="space-y-4">
          <h2 className="section-title">System Design</h2>
          <div className="relative flex-1 overflow-hidden rounded space-y-2">
            <div className="relative overflow-hidden rounded-xl">
              <Image
                src="/projects/mirai/overall-system-design-diagram.webp"
                alt="Overall system design diagram"
                width={1200}
                height={685}
                className="w-full h-auto block"
              />
            </div>
          </div>
          <p className="body-text">
            At the foundation, we chose{" "}
            <Link
              href="https://supabase.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-link"
            >
              Supabase
            </Link>{" "}
            to host our database. Its Postgres relational database provides ACID
            compliance and data integrity essential for inventory transactions,
            along with built-in authentication and file storage for product
            images.
          </p>
          <p className="body-text">
            The core backend service is built with{" "}
            <Link
              href="https://spring.io/projects/spring-boot"
              target="_blank"
              rel="noopener noreferrer"
              className="text-link"
            >
              Spring Boot
            </Link>{" "}
            in Java, chosen for its mature security stack and strong support for
            building RESTful APIs and microservices.
          </p>
          <p className="body-text">
            What makes this architecture event-driven is{" "}
            <Link
              href="https://kafka.apache.org"
              target="_blank"
              rel="noopener noreferrer"
              className="text-link"
            >
              Kafka
            </Link>{" "}
            at the center. Every inventory change publishes an event, which
            flows to two downstream Python microservices: the Forecasting
            Service for demand calculations, and the Messaging Service for
            alerts via{" "}
            <Link
              href="https://docs.slack.dev"
              target="_blank"
              rel="noopener noreferrer"
              className="text-link"
            >
              Slack
            </Link>
            , the main communication tool used by Mirai employees.
          </p>
        </div>

        <div className="space-y-4">
          <h2 className="section-title">Demand Forecasting</h2>
          <div className="relative flex-1 overflow-hidden rounded-xl space-y-2 bg-white py-1">
            <div className="relative overflow-hidden mx-auto max-w-md">
              <Image
                src="/projects/mirai/forecasting-service-diagram.webp"
                alt="Forecasting service architecture diagram"
                width={1200}
                height={1169}
                className="w-full h-auto block"
              />
            </div>
          </div>
          <p className="body-text">
            The Forecasting Service consumes inventory events from Kafka,
            validates and batches them, then feeds them into the forecasting
            engine. The engine loads historical sales data from Supabase,
            analyzes demand trends, and calculates reorder quantities. Forecasts
            are upserted back into the database and surfaced on the dashboard.
          </p>
          <p className="body-text">
            When stock drops below a threshold, the action layer triggers the
            Messaging Service, which sends restock alerts to staff through
            Slack.
          </p>
        </div>

        <div className="space-y-4">
          <h2 className="section-title">Results</h2>
          <p className="body-text">
            We set out to rebuild the old system due to deep-rooted performance
            issues and scalability limitations. The new system responds 10x
            faster and reduced monthly costs by 45%.
          </p>
          <p className="body-text">
            With constant feedback from the Mirai team, we tailored the tool to
            how they actually operate:
          </p>
          <ul className="space-y-2 body-text list-disc list-inside">
            <li>
              Tasks became faster, intuitive, and less error-prone for general
              employees
            </li>
            <li>
              Managers spend less time searching for real stock level answers
            </li>
            <li>
              Admins gained inventory insights that convert into proactive,
              actionable decisions
            </li>
          </ul>
        </div>
      </div>
    </StaggeredContainer>
  );
}
