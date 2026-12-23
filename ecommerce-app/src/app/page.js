import Image from "next/image";
import Link from "next/link";
import Price from "@/components/Price";
import RecentlyViewed from "@/components/RecentlyViewed";
import { SITE_NAME, SITE_TAGLINE } from "@/config/site";
import { findCoupon } from "@/lib/coupons";
import { getCategories, getProducts } from "@/lib/products";

// The welcome offer advertised on the home page (a real code, see lib/coupons.js)
const FEATURED_COUPON = "WELCOME15";
const BUDGET_PRICE = 20;
const CAROUSEL_SIZE = 8;

// Short labels for the category tiles (the API names are long)
const CATEGORY_LABELS = {
  electronics: "Electronics",
  jewelery: "Jewelry",
  "men's clothing": "Men",
  "women's clothing": "Women",
};

// Each one is a feature the store really has
const BENEFITS = [
  { title: "Secure checkout", text: "Prices verified on our server" },
  { title: "Track every order", text: "From placed to delivered" },
  { title: "Easy cancellation", text: "Any time before shipping" },
  { title: "Shop in $ or ₹", text: "Switch currency in the header" },
];

// Product photos have white backgrounds; "multiply" blends them into the grey
// tiles in light mode. Dark mode keeps them as they are.
const BLEND = "mix-blend-multiply dark:mix-blend-normal";

const byPopularity = (a, b) => b.rating.count - a.rating.count;
const byRating = (a, b) => b.rating.rate - a.rating.rate;

// The products and categories are cached (see lib/products.js), so this page is built ahead of time
export default async function HomePage() {
  const [products, categories] = await Promise.all([getProducts(), getCategories()]);
  const popular = products.toSorted(byPopularity);
  const coupon = findCoupon(FEATURED_COUPON);
  const bestIn = (category) => products.filter((p) => p.category === category).toSorted(byRating)[0];

  return (
    <>
      <Hero product={bestIn("electronics") ?? popular[0]} />
      <CategoryTiles categories={categories} bestIn={bestIn} />
      {coupon && <SaleBanner coupon={coupon} images={[bestIn("women's clothing"), bestIn("men's clothing")]} />}
      <LatestCollection products={popular.slice(0, CAROUSEL_SIZE)} />
      <CollectionTiles
        tiles={[
          { title: "New Arrivals", href: "/products", button: "Shop the latest", product: products.at(-1) },
          { title: "Top Rated", href: "/products?sort=rating", button: "Shop top rated", product: products.toSorted(byRating)[0] },
          {
            title: `Under $${BUDGET_PRICE}`,
            href: `/products?max=${BUDGET_PRICE}&sort=price-asc`,
            button: "Shop deals",
            product: products.filter((p) => p.price < BUDGET_PRICE).toSorted(byPopularity)[0],
          },
        ]}
      />
      <Benefits />
      <RecentlyViewed />
    </>
  );
}

// Split hero: big headline on the left, one hero product on a diagonal panel on the right
function Hero({ product }) {
  return (
    <section className="overflow-hidden bg-gray-100">
      <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:px-8 lg:py-24">
        {/* The diagonal white panel behind the product. It is placed inside the centered
            content box (not the screen), so it stays behind the product at any zoom level
            or screen width, and stretches from there to the right edge of the screen. */}
        <div
          className="absolute inset-y-0 left-[52%] hidden bg-white lg:block"
          style={{ right: "calc(50% - 50vw)", clipPath: "polygon(18% 0, 100% 0, 100% 100%, 0 100%)" }}
        />
        <div className="relative">
          <p className="text-sm font-medium uppercase tracking-[0.25em] text-gray-500">{SITE_TAGLINE}</p>
          <h1 className="mt-4 text-5xl font-light tracking-tight text-gray-900 sm:text-6xl lg:text-7xl">
            The Everyday
            <span className="block font-semibold">Collection</span>
          </h1>
          <p className="mt-6 max-w-md text-gray-600">
            Fashion, jewelry and tech chosen for quality and fair prices. One cart, secure checkout, and every
            order tracked to your door.
          </p>
          <div className="mt-10 flex flex-wrap gap-3">
            <Link href="/products" className="bg-gray-900 px-8 py-3 text-sm font-semibold uppercase tracking-wider text-gray-50 hover:bg-gray-700">
              Shop now
            </Link>
            <Link
              href="#latest"
              className="border border-gray-900 px-8 py-3 text-sm font-semibold uppercase tracking-wider text-gray-900 hover:bg-gray-900 hover:text-gray-50"
            >
              Explore
            </Link>
          </div>
        </div>

        {product && (
          <Link href={`/products/${product.id}`} className="group relative mx-auto block h-80 w-full max-w-md sm:h-[26rem]">
            <Image
              src={product.image}
              alt={product.title}
              fill
              priority
              sizes="(min-width: 1024px) 448px, 90vw"
              className={`object-contain p-6 drop-shadow-2xl transition-transform duration-500 group-hover:scale-105 ${BLEND}`}
            />
            <span className="absolute bottom-2 right-2 bg-white px-4 py-2 text-sm shadow-lg">
              <span className="block max-w-[12rem] truncate font-medium text-gray-900">{product.title}</span>
              <span className="text-gray-600">
                <Price amount={product.price} />
              </span>
            </span>
          </Link>
        )}
      </div>
    </section>
  );
}

// Four light tiles: small uppercase label + underlined "Shop now", image on the right
function CategoryTiles({ categories, bestIn }) {
  return (
    <section aria-label="Shop by category" className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <ul className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {categories.map((category) => {
          const cover = bestIn(category);
          return (
            <li key={category}>
              <Link
                href={`/products?category=${encodeURIComponent(category)}`}
                className="group relative flex h-48 overflow-hidden bg-gray-100 p-5 sm:h-56"
              >
                <div className="relative z-10 mt-auto">
                  <p className="text-xs font-medium uppercase tracking-[0.2em] text-gray-500">Collection</p>
                  <p className="mt-1 text-lg font-semibold text-gray-900">{CATEGORY_LABELS[category] ?? category}</p>
                  <span className="mt-1 inline-block text-sm text-gray-900 underline underline-offset-4 group-hover:text-indigo-600">
                    Shop now
                  </span>
                </div>
                {cover && (
                  <Image
                    src={cover.image}
                    alt=""
                    width={160}
                    height={160}
                    className={`absolute -right-2 top-4 h-32 w-32 object-contain transition-transform duration-500 group-hover:scale-110 sm:h-40 sm:w-40 ${BLEND}`}
                  />
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

// Big offer banner with the real welcome coupon and two shop-by-gender buttons
function SaleBanner({ coupon, images }) {
  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <div className="relative grid overflow-hidden bg-gray-200 lg:grid-cols-2">
        <div className="relative z-10 px-8 py-14 sm:px-14">
          <p className="text-sm font-medium uppercase tracking-[0.3em] text-gray-600">The welcome</p>
          <p className="mt-2 text-7xl font-black uppercase leading-none tracking-tight text-gray-900 sm:text-8xl">
            Sale
          </p>
          <p className="mt-6 text-xl text-gray-900">{coupon.description}</p>
          <p className="mt-1 text-gray-600">
            Use code <strong className="font-mono tracking-widest text-gray-900">{coupon.code}</strong> at checkout.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href={`/products?category=${encodeURIComponent("women's clothing")}`}
              className="bg-gray-900 px-8 py-3 text-sm font-semibold uppercase tracking-wider text-gray-50 hover:bg-gray-700"
            >
              Shop women
            </Link>
            <Link
              href={`/products?category=${encodeURIComponent("men's clothing")}`}
              className="bg-gray-900 px-8 py-3 text-sm font-semibold uppercase tracking-wider text-gray-50 hover:bg-gray-700"
            >
              Shop men
            </Link>
          </div>
        </div>
        <div className="relative hidden h-full min-h-80 lg:block">
          {images.filter(Boolean).map((product, index) => (
            <Image
              key={product.id}
              src={product.image}
              alt=""
              width={260}
              height={320}
              className={`absolute h-72 w-56 object-contain ${BLEND} ${index === 0 ? "left-8 top-8" : "bottom-6 right-10"}`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

// A horizontal, swipeable row (CSS scroll snap, no library)
function LatestCollection({ products }) {
  return (
    <section id="latest" aria-labelledby="latest-heading" className="mx-auto max-w-7xl scroll-mt-20 px-4 py-16 sm:px-6 lg:px-8">
      <div className="flex items-end justify-between">
        <h2 id="latest-heading" className="text-3xl font-light text-gray-900">
          Latest <span className="font-semibold">Collection</span>
        </h2>
        <Link href="/products" className="text-sm text-gray-900 underline underline-offset-4 hover:text-indigo-600">
          View all
        </Link>
      </div>
      <ul className="mt-8 flex snap-x snap-mandatory gap-5 overflow-x-auto pb-4">
        {products.map((product) => (
          <li key={product.id} className="w-56 shrink-0 snap-start sm:w-64">
            <Link href={`/products/${product.id}`} className="group block">
              <div className="relative h-64 bg-gray-100 sm:h-72">
                <Image
                  src={product.image}
                  alt=""
                  fill
                  sizes="256px"
                  className={`object-contain p-8 transition-transform duration-500 group-hover:scale-105 ${BLEND}`}
                />
                {product.rating.count > 0 && (
                  <span className="absolute left-3 top-3 bg-white px-2 py-0.5 text-xs font-medium text-gray-900">
                    ★ {product.rating.rate}
                  </span>
                )}
              </div>
              <p className="mt-3 line-clamp-1 text-sm text-gray-900 group-hover:underline">{product.title}</p>
              <p className="mt-1 text-sm font-semibold text-gray-900">
                <Price amount={product.price} />
              </p>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

// Three tall tiles with the title and a button laid over the image
function CollectionTiles({ tiles }) {
  return (
    <section aria-label="Collections" className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
      <ul className="grid gap-4 md:grid-cols-3">
        {tiles
          .filter((tile) => tile.product)
          .map((tile) => (
            <li key={tile.title}>
              <Link href={tile.href} className="group relative flex h-96 flex-col items-center justify-end overflow-hidden bg-gray-100 p-8">
                <Image
                  src={tile.product.image}
                  alt=""
                  fill
                  sizes="(min-width: 768px) 33vw, 100vw"
                  className={`object-contain p-12 pb-32 transition-transform duration-500 group-hover:scale-105 ${BLEND}`}
                />
                <p className="relative text-3xl font-light text-gray-900">{tile.title}</p>
                <span className="relative mt-4 bg-white px-6 py-2.5 text-xs font-semibold uppercase tracking-wider text-gray-900 shadow-sm group-hover:bg-gray-900 group-hover:text-gray-50">
                  {tile.button}
                </span>
              </Link>
            </li>
          ))}
      </ul>
    </section>
  );
}

function Benefits() {
  return (
    <section aria-label={`Why shop with ${SITE_NAME}`} className="border-t border-gray-200">
      <ul className="mx-auto grid max-w-7xl grid-cols-2 gap-8 px-4 py-12 text-center sm:px-6 lg:grid-cols-4 lg:px-8">
        {BENEFITS.map((benefit) => (
          <li key={benefit.title}>
            <p className="text-sm font-semibold uppercase tracking-wider text-gray-900">{benefit.title}</p>
            <p className="mt-1 text-sm text-gray-500">{benefit.text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
