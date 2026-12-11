import { auth } from "@/auth";
import prisma from "@/lib/prisma";
import { ServiceRequestForm } from "@/components/customer/service-request-form";
import {
  Wrench,
  Search,
  X,
  MessageCircle,
  Star,
  MapPin,
  Phone,
  User,
  BadgeCheck,
  Briefcase,
  HardHat,
} from "lucide-react";
import Link from "next/link";
import type { Metadata } from "next";
import { computeVerified } from "@/lib/stripe";
import { normalizeUkPostcode } from "@/lib/uk-postcode";

export const metadata: Metadata = { title: "Browse Services — HomeCreww" };

/** Trader profile fields stored as JSON in User.avatar (set at registration / Google signup). */
function parseTraderProfile(raw: string | null | undefined) {
  const empty = {
    picture: null as string | null,
    specialization: [] as string[],
    years: null as number | null,
  };
  if (!raw || !raw.startsWith("{")) return empty;
  try {
    const p = JSON.parse(raw) as {
      picture?: unknown;
      specialization?: unknown;
      yearsExperience?: unknown;
    };
    return {
      picture:
        typeof p.picture === "string" && p.picture.startsWith("http") ? p.picture : null,
      specialization: Array.isArray(p.specialization)
        ? p.specialization.filter((s): s is string => typeof s === "string")
        : [],
      years: typeof p.yearsExperience === "number" ? p.yearsExperience : null,
    };
  } catch {
    return empty;
  }
}

export default async function CustomerServicesPage({
  searchParams,
}: {
  searchParams: Promise<{ search?: string; category?: string }>;
}) {
  const session = await auth();
  const params = await searchParams;
  const searchQuery = params.search?.trim() ?? "";
  const categoryFilter = params.category?.trim() ?? "";

  const [allServices, myRequests] = await Promise.all([
    prisma.service
      .findMany({
        where: { isActive: true },
        orderBy: { createdAt: "desc" },
        include: {
          contractor: {
            select: {
              name: true,
              avatar: true,
              postcode: true,
              phone: true,
              stripeOnboardingDone: true,
              stripePayoutsEnabled: true,
              reviewsReceived: { select: { rating: true } },
            },
          },
        },
      })
      .catch(() => []),
    prisma.serviceRequest
      .findMany({
        where: { clientId: session?.user?.id ?? "" },
        select: {
          id: true,
          serviceId: true,
          status: true,
          marketplaceJobId: true,
          marketplaceJob: {
            select: {
              status: true,
              review: { select: { id: true } },
            },
          },
        },
      })
      .catch(() => []),
  ]);

  // Filter by search query and/or category
  const services = allServices.filter((s) => {
    const matchesSearch =
      !searchQuery ||
      s.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.contractor.name.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCategory = !categoryFilter || s.category === categoryFilter;

    return matchesSearch && matchesCategory;
  });

  const myRequestMap = new Map(
    myRequests.map((r) => [
      r.serviceId,
      {
        id: r.id,
        status: r.status,
        marketplaceJobId: r.marketplaceJobId,
        jobStatus: r.marketplaceJob?.status ?? null,
        hasReview: Boolean(r.marketplaceJob?.review),
      },
    ])
  );

  // Get unique categories for filter pills
  const categories = [...new Set(allServices.map((s) => s.category))].sort();

  return (
    <div className="p-4 lg:p-6 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Browse Services</h1>
        <p className="text-gray-500 text-sm mt-1">
          {allServices.length} services available — browse verified traders and request a quote
        </p>
      </div>

      {/* Search bar */}
      <form method="GET" className="flex gap-2">
        <div className="flex-1 relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            name="search"
            defaultValue={searchQuery}
            type="text"
            placeholder="Search by service, category or trader..."
            className="w-full h-11 pl-10 pr-4 border border-gray-200 rounded-xl text-sm text-gray-800 bg-white focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition"
          />
          {categoryFilter && (
            <input type="hidden" name="category" value={categoryFilter} />
          )}
        </div>
        <button
          type="submit"
          className="h-11 px-5 bg-orange-500 hover:bg-orange-600 text-white font-semibold text-sm rounded-xl transition-colors"
        >
          Search
        </button>
        {(searchQuery || categoryFilter) && (
          <Link
            href="/customer/services"
            className="h-11 px-4 border border-gray-200 hover:bg-gray-50 text-gray-600 text-sm font-medium rounded-xl flex items-center gap-1.5 transition-colors"
          >
            <X className="w-4 h-4" /> Clear
          </Link>
        )}
      </form>

      {/* Active search indicator */}
      {searchQuery && (
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-500">
            Showing <span className="font-semibold text-gray-900">{services.length}</span> results for
          </span>
          <span className="inline-flex items-center gap-1.5 bg-orange-100 text-[#0B2A4A] text-sm font-semibold px-3 py-1 rounded-full">
            <Search className="w-3.5 h-3.5" />
            {searchQuery}
            <Link href={categoryFilter ? `/customer/services?category=${encodeURIComponent(categoryFilter)}` : "/customer/services"}>
              <X className="w-3.5 h-3.5 hover:text-[#0B2A4A]" />
            </Link>
          </span>
        </div>
      )}

      {/* Category filter pills */}
      {categories.length > 0 && (
        <div className="flex flex-wrap gap-2">
          <Link
            href={searchQuery ? `/customer/services?search=${encodeURIComponent(searchQuery)}` : "/customer/services"}
            className={`text-xs font-semibold px-3 py-1.5 rounded-full border transition-colors ${
              !categoryFilter
                ? "bg-orange-500 text-white border-orange-500"
                : "bg-white text-gray-600 border-gray-200 hover:border-orange-300 hover:text-orange-600"
            }`}
          >
            All
          </Link>
          {categories.map((cat) => {
            const isActive = cat === categoryFilter;
            const href = isActive
              ? searchQuery ? `/customer/services?search=${encodeURIComponent(searchQuery)}` : "/customer/services"
              : searchQuery
              ? `/customer/services?search=${encodeURIComponent(searchQuery)}&category=${encodeURIComponent(cat)}`
              : `/customer/services?category=${encodeURIComponent(cat)}`;
            return (
              <Link
                key={cat}
                href={href}
                className={`text-xs font-semibold px-3 py-1.5 rounded-full border transition-colors ${
                  isActive
                    ? "bg-orange-500 text-white border-orange-500"
                    : "bg-white text-gray-600 border-gray-200 hover:border-orange-300 hover:text-orange-600"
                }`}
              >
                {cat}
              </Link>
            );
          })}
        </div>
      )}

      {/* Results */}
      {services.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-14 text-center">
          <Wrench className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <h2 className="text-lg font-semibold text-gray-700 mb-1">
            {searchQuery ? `No results for "${searchQuery}"` : "No services yet"}
          </h2>
          <p className="text-gray-400 text-sm mt-1">
            {searchQuery
              ? "Try different keywords or browse all services"
              : "Traders haven't listed any services yet. Check back soon!"}
          </p>
          {searchQuery && (
            <Link href="/customer/services"
              className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-orange-600 hover:text-[#0B2A4A] transition-colors">
              ← Browse all services
            </Link>
          )}
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {services.map((service) => {
            const myRequest = myRequestMap.get(service.id);
            const c = service.contractor;
            const traderName = c.name.split(" — ")[0] ?? c.name;
            const profile = parseTraderProfile(c.avatar);
            const traderReviews = c.reviewsReceived ?? [];
            const reviewCount = traderReviews.length;
            const avgRating =
              reviewCount > 0
                ? traderReviews.reduce((sum, r) => sum + r.rating, 0) / reviewCount
                : null;
            const verified = computeVerified({
              onboardingDone: c.stripeOnboardingDone,
              payoutsEnabled: c.stripePayoutsEnabled,
            });
            const acceptedStatuses = ["ACCEPTED", "IN_PROGRESS", "COMPLETED"];
            const canCall =
              Boolean(c.phone) &&
              Boolean(myRequest) &&
              acceptedStatuses.includes(myRequest?.status ?? "");
            const canLeaveReview =
              Boolean(myRequest?.marketplaceJobId) &&
              (myRequest?.jobStatus === "COMPLETED" || myRequest?.jobStatus === "PAID_OUT") &&
              !myRequest?.hasReview;
            const tags = [
              service.category,
              ...profile.specialization,
            ]
              .filter((t, i, arr) => arr.indexOf(t) === i)
              .slice(0, 4);
            const postcode = c.postcode ? normalizeUkPostcode(c.postcode) : "";

            return (
              <div
                key={service.id}
                className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition-shadow hover:shadow-md sm:p-5"
              >
                <div className="flex flex-col gap-4 sm:flex-row">
                  {/* Avatar */}
                  <div className="flex shrink-0 items-center gap-3 sm:w-28 sm:flex-col sm:items-center">
                    <div className="flex h-24 w-24 flex-col items-center justify-center rounded-2xl bg-gradient-to-br from-orange-50 via-white to-slate-100">
                      {profile.picture ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={profile.picture} alt={traderName} className="h-16 w-16 rounded-full object-cover shadow-sm" />
                      ) : (
                        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-white shadow-sm">
                          <User className="h-7 w-7 text-[#0B2A4A]" />
                        </div>
                      )}
                      <HardHat className="mt-1 h-3.5 w-3.5 text-orange-500/80" />
                    </div>
                  </div>

                  {/* Details */}
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-lg font-bold text-[#0B2A4A]">{traderName}</h3>
                      {verified ? (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-orange-600">
                          <BadgeCheck className="h-4 w-4" />
                          Verified Tradesman
                        </span>
                      ) : (
                        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-500">
                          Pending verification
                        </span>
                      )}
                    </div>

                    <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-slate-600">
                      {avgRating !== null ? (
                        <span className="inline-flex items-center gap-1 font-medium">
                          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                          {avgRating.toFixed(1)}
                          <span className="font-normal text-slate-400">
                            ({reviewCount} {reviewCount === 1 ? "review" : "reviews"})
                          </span>
                        </span>
                      ) : (
                        <span className="text-slate-400">No reviews yet</span>
                      )}
                      {postcode && (
                        <span className="inline-flex items-center gap-1 text-slate-500">
                          <MapPin className="h-3.5 w-3.5 text-slate-400" />
                          {postcode}
                        </span>
                      )}
                    </div>

                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {tags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-full bg-orange-50 px-2.5 py-0.5 text-xs font-medium text-[#0B2A4A]"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>

                    <p className="mt-2.5 line-clamp-2 text-sm leading-relaxed text-slate-600">
                      <span className="font-medium text-slate-800">{service.title}. </span>
                      {service.description}
                    </p>

                    <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs font-medium text-slate-500">
                      {profile.years !== null && (
                        <span className="inline-flex items-center gap-1.5">
                          <Briefcase className="h-3.5 w-3.5 text-slate-400" />
                          {profile.years}+ years experience
                        </span>
                      )}
                    </div>

                  {myRequest && (
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <span
                        className={`text-xs font-semibold px-3 py-1.5 rounded-full ${
                          myRequest.status === "PENDING" ? "bg-amber-100 text-amber-700" :
                          myRequest.status === "ACCEPTED" || myRequest.status === "IN_PROGRESS" ? "bg-blue-100 text-blue-700" :
                          myRequest.status === "COMPLETED" ? "bg-green-100 text-green-700" :
                          "bg-red-100 text-red-600"
                        }`}
                      >
                        {myRequest.status === "PENDING" ? "✓ Request Sent" :
                         myRequest.status === "ACCEPTED" ? "✓ Accepted" :
                         myRequest.status === "IN_PROGRESS" ? "🔨 In Progress" :
                         myRequest.status === "COMPLETED" ? "✓ Completed" : "✗ Rejected"}
                      </span>
                      {canLeaveReview && myRequest.marketplaceJobId && (
                        <Link
                          href={`/customer/jobs/${myRequest.marketplaceJobId}`}
                          className="inline-flex items-center gap-1.5 rounded-full bg-amber-500 px-3 py-1.5 text-xs font-semibold text-white hover:bg-amber-600"
                        >
                          <Star className="h-3.5 w-3.5 fill-white text-white" />
                          Leave a Review
                        </Link>
                      )}
                    </div>
                  )}
                </div>

                {/* Price & actions */}
                <div className="flex shrink-0 flex-row items-center justify-between gap-3 border-t border-slate-100 pt-3 sm:w-40 sm:flex-col sm:items-stretch sm:justify-start sm:border-l sm:border-t-0 sm:pl-5 sm:pt-0">
                  <div className="sm:text-right">
                    <p className="text-xl font-extrabold text-slate-900">
                      {service.priceFrom != null
                        ? `£${service.priceFrom.toLocaleString("en-GB")}`
                        : "Quote"}
                      {service.priceTo != null && service.priceTo !== service.priceFrom && (
                        <span className="text-sm font-semibold text-slate-500">
                          {" "}– £{service.priceTo.toLocaleString("en-GB")}
                        </span>
                      )}
                    </p>
                    <p className="text-[11px] text-slate-400">
                      {service.priceUnit ?? "(or fixed price)"}
                    </p>
                  </div>

                  <div className="flex gap-2 sm:mt-3 sm:flex-col">
                    {myRequest ? (
                      <Link
                        href={`/customer/messages/${myRequest.id}`}
                        className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-lg bg-orange-500 px-4 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-orange-600 sm:flex-none"
                      >
                        <MessageCircle className="h-4 w-4" />
                        Contact
                      </Link>
                    ) : (
                      <ServiceRequestForm
                        serviceId={service.id}
                        serviceTitle={service.title}
                        label="Contact"
                      />
                    )}
                    {canCall ? (
                      <a
                        href={`tel:${c.phone}`}
                        className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-lg border border-orange-500 px-3 text-sm font-semibold text-[#0B2A4A] transition-colors hover:bg-orange-50 sm:flex-none"
                      >
                        <Phone className="h-3.5 w-3.5" />
                        Call
                      </a>
                    ) : (
                      <button
                        type="button"
                        disabled
                        title="Phone number is shared after your request is accepted"
                        className="inline-flex h-10 flex-1 cursor-not-allowed items-center justify-center gap-1.5 rounded-lg border border-slate-200 px-3 text-sm font-semibold text-slate-400 sm:flex-none"
                      >
                        <Phone className="h-3.5 w-3.5" />
                        Call
                      </button>
                    )}
                  </div>
                </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
