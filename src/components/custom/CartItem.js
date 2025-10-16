import { supabase } from "@/helper/supabase";
import { Stack, Image, Text, Flex, Button, Spinner } from "@chakra-ui/react";
import { useEffect, useState } from "react";

export default function CartItem({ data, onRemove }) {
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const getProduct = async () => {
      setLoading(true);
      const { data: product, error } = await supabase
        .from("products")
        .select("*")
        .eq("slug", data.product_id)
        .limit(1)
        .single();

      if (product) setProduct(product);
      setLoading(false);
    };

    getProduct();
  }, [data.product_id]);

  const handleRemove = () => {
    const storedCart = JSON.parse(localStorage.getItem("cart")) || [];

    // Filter out the item with this product_id
    const updatedCart = storedCart.filter(
      (item) => item.product_id !== data.product_id
    );

    // Save back to localStorage
    localStorage.setItem("cart", JSON.stringify(updatedCart));

    // Optional: notify parent to re-render
    if (onRemove) onRemove(updatedCart);
  };

  if (loading) {
    return (
      <Flex justify="center" align="center" p={4}>
        <Spinner size="md" color="blue.500" />
      </Flex>
    );
  }

  if (!product) {
    return (
      <Flex justify="center" align="center" p={4}>
        <Text color="red.500">Product not found.</Text>
      </Flex>
    );
  }

  return (
    <Flex
      p={2}
      gap={3}
      alignItems="center"
      borderBottom="1px solid lightgray"
    >
      <Image boxSize="80px" src={product.images?.[0]} alt={product.title} />
      <Stack ml={4} mr="auto" spacing={1}>
        <Text fontWeight="medium">{product.title}</Text>
        <Text fontSize="sm" color="gray.600">
          Quantity: {data.quantity} @ PHP{product.price}
        </Text>
      </Stack>
      <Stack align="end">
        <Button
          variant="link"
          color="red.500"
          size="xs"
          onClick={handleRemove}
        >
          Remove
        </Button>
        <Text fontWeight="bold">
          PHP {(product.price * data.quantity).toLocaleString()}
        </Text>
      </Stack>
    </Flex>
  );
}
