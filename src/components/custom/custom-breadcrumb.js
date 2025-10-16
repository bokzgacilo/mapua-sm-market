import formatTitle from "@/helper/slug";
import { Breadcrumb } from "@chakra-ui/react";
import Link from "next/link";

export default function CustomBreadcrumb({ data = {}, ...props }) {
  return (
    <Breadcrumb.Root {...props}>
      <Breadcrumb.List>
        {/* Root */}
        <Breadcrumb.Item>
          <Link href="/">{formatTitle(data.root || "Home")}</Link>
        </Breadcrumb.Item>

        {/* First */}
        {data.first && (
          <>
            <Breadcrumb.Separator />
            <Breadcrumb.Item>
              <Link href={`/${data.first}`}>{formatTitle(data.first)}</Link>
            </Breadcrumb.Item>
          </>
        )}

        {/* Second */}
        {data.second && (
          <>
            <Breadcrumb.Separator />
            <Breadcrumb.Item>
              <Link href={`/${data.first}/${data.second}`}>
                {formatTitle(data.second)}
              </Link>
            </Breadcrumb.Item>
          </>
        )}

        {/* Third */}
        {data.third && (
          <>
            <Breadcrumb.Separator />
            <Breadcrumb.Item>
              <Link href={`/${data.first}/${data.second}/${data.third}`}>
                {formatTitle(data.third)}
              </Link>
            </Breadcrumb.Item>
          </>
        )}
      </Breadcrumb.List>
    </Breadcrumb.Root>
  );
}
