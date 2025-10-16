"use client";
import { useRouter } from "next/router";
import {
  Heading,
  Stack,
  Flex,
  Card,
  HStack,
  Button,
  NativeSelect,
  IconButton,
  Separator,
  SimpleGrid,
  Center,
  Spinner,
} from "@chakra-ui/react";
import Head from "next/head";
import CustomBreadcrumb from "@/components/custom/custom-breadcrumb";
import { FiFilter } from "react-icons/fi";
import { useEffect, useState } from "react";
import { supabase } from "@/helper/supabase";
import ProductCard from "@/components/custom/product-card";
import MobileCategorySelector from "@/components/custom/MobileCategorySelector";

export default function SearchPage() {
  const router = useRouter();
  const { slug } = router.query;
  const [results, setResults] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!slug) return;

    const fetchSearchResults = async () => {
      setIsLoading(true);

      const { data, error } = await supabase
        .from("products")
        .select("*")
        .ilike("title", `%${slug}%`); 

      if (error) {
        console.error(error);
        setResults([]);
      } else {
        setResults(data);
      }

      setTimeout(() => setIsLoading(false), 1000);
    };

    fetchSearchResults();
  }, [slug]);

  const pageTitle = slug
    ? `Search: ${slug} | SM Supermarket`
    : "Search | SM Supermarket";

  return (
    <>
      <Head>
        <title>{pageTitle}</title>
      </Head>

      <Stack p={4} gap={4}>
        <CustomBreadcrumb data={{ root: "home", first: "search", second: slug }} display={{base: "none", md: "block"}} />
        <Heading size={{base: "lg", md: "3xl"}} color="#0030FF">
          Search results for “{slug}”
        </Heading>

        <Card.Root>
          <Card.Body p={0}>
            <Stack p={4}>
              <HStack flexWrap="wrap">
                <Flex direction="row" gap={4}>
                  <Button variant="solid" colorPalette="blue">
                    All
                  </Button>
                  <Button variant="outline">New</Button>
                  <Button variant="outline">Sale</Button>
                </Flex>
                <Flex gap={4} ml={{base: 0, md: "auto"}} w="250px">
                  <IconButton rounded="full" variant="outline">
                    <FiFilter />
                  </IconButton>
                  <Separator orientation="vertical" />
                  <NativeSelect.Root variant="subtle">
                    <NativeSelect.Field>
                      <option>Relevance</option>
                      <option>Price: Low to High</option>
                      <option>Price: High to Low</option>
                    </NativeSelect.Field>
                    <NativeSelect.Indicator />
                  </NativeSelect.Root>
                </Flex>
              </HStack>

              {isLoading ? (
                <Center>
                  <Stack gap={8} p={4} alignItems="center">
                    <Spinner color="blue.500" borderWidth="4px" size="xl" />
                    <Heading>Loading results...</Heading>
                  </Stack>
                </Center>
              ) : results.length > 0 ? (
                <SimpleGrid mt={4} columns={{ base: 2, md: 5 }} gap={4}>
                  {results.map((item, key) => (
                    <ProductCard data={item} key={key} />
                  ))}
                </SimpleGrid>
              ) : (
                <Center p={10}>
                  <Heading size="md" color="gray.600">
                    No products found for “{slug}”
                  </Heading>
                </Center>
              )}
            </Stack>
          </Card.Body>
        </Card.Root>
      </Stack>
    </>
  );
}
