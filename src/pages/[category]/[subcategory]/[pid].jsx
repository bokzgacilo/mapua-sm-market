// pages/category/[type].js

import {
  Button,
  Card,
  Center,
  CloseButton,
  Dialog,
  Flex,
  Heading,
  HStack,
  IconButton,
  Image,
  NumberInput,
  Portal,
  SimpleGrid,
  Spinner,
  Stack,
  Text,
} from '@chakra-ui/react';
import dynamic from 'next/dynamic';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { PiMinus, PiPlus } from 'react-icons/pi';
import Slider from 'react-slick';
import CustomBreadcrumb from '@/components/custom/custom-breadcrumb';
import formatTitle from '@/helper/slug';
import { supabase } from '@/helper/supabase';

const ModelViewer = dynamic(() => import('@/components/custom/ModelViewer'), {
  ssr: false,
  loading: () => <p>Loading 3D model...</p>,
});

export default function ProductPage() {
  const router = useRouter();
  const { category, subcategory, pid } = router.query;
  const [open, setOpen] = useState(false);

  const [product, setProduct] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const [quantity, setQuantity] = useState(1);

  // Fetch product data
  useEffect(() => {
    if (!pid) return;

    const getProduct = async () => {
      setIsLoading(true);
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .eq('slug', pid)
        .limit(1)
        .single(); // fetch single row directly

      if (error) {
        console.error('Error fetching product:', error);
        setIsLoading(false);
        return;
      }

      setProduct(data);
      setIsLoading(false);
      console.log(data);
    };

    getProduct();
  }, [pid]);

  const pageTitle = pid
    ? `${formatTitle(pid)} | SM Supermarket`
    : 'Category | SM Supermarket';

  const settings = {
    customPaging: (i) => (
      <Image
        width='100px'
        height='100px'
        src={product?.images[i]}
        alt={`thumb-${i}`}
        objectFit='contain'
        border='1px solid lightgray'
      />
    ),
    arrows: true,
    dotsClass: 'slick-dots slick-thumb',
    dots: true,
    infinite: true,
    speed: 500,
    slidesToShow: 1,
    slidesToScroll: 1,
  };

  const addToCart = () => {
    // Get existing cart from localStorage, or empty array if none
    const existingCart = JSON.parse(localStorage.getItem('cart')) || [];

    // Check if item already exists in cart
    const existingItemIndex = existingCart.findIndex(
      (item) => item.product_id === pid,
    );

    if (existingItemIndex !== -1) {
      // If product already in cart, just update its quantity
      existingCart[existingItemIndex].quantity += quantity;
    } else {
      // Otherwise, push new item
      existingCart.push({
        product_id: pid,
        quantity: quantity,
      });
    }

    // Save updated cart back to localStorage
    localStorage.setItem('cart', JSON.stringify(existingCart));

    alert('Item added to cart!');
  };

  return (
    <>
      <Head>
        <title>{pageTitle}</title>
      </Head>

      <Stack p={4} gap={4}>
        <CustomBreadcrumb
          data={{
            root: 'home',
            first: category,
            second: subcategory,
            third: pid,
          }}
        />

        <Card.Root>
          <Card.Body p={4}>
            {isLoading ? (
              <Center>
                <Stack gap={8} p={4} alignItems='center'>
                  <Spinner color='blue.500' borderWidth='4px' size='xl' />
                  <Heading>{pageTitle}</Heading>
                </Stack>
              </Center>
            ) : (
              <SimpleGrid
                p={4}
                templateColumns={{ base: '1fr', md: '800px 1fr' }}
                gap={8}
              >
                <Stack gap={4}>
                  <HStack>
                    <Dialog.Root
                      size='xl'
                      lazyMount
                      open={open}
                      onOpenChange={(e) => setOpen(e.open)}
                    >
                      <Dialog.Trigger asChild>
                        <Button colorPalette='blue'>View 3D</Button>
                      </Dialog.Trigger>
                      <Portal>
                        <Dialog.Backdrop />
                        <Dialog.Positioner>
                          <Dialog.Content>
                            <Dialog.Header>
                              <Dialog.Title>{pageTitle}</Dialog.Title>
                            </Dialog.Header>
                            <Dialog.Body>
                              <ModelViewer
                                src={product['3d_model']}
                                alt='3D model of product'
                                auto-rotate
                                camera-controls
                                ar
                              />
                            </Dialog.Body>
                            <Dialog.Footer>
                              <Dialog.ActionTrigger asChild>
                                <Button variant='outline'>Close</Button>
                              </Dialog.ActionTrigger>
                            </Dialog.Footer>
                            <Dialog.CloseTrigger asChild>
                              <CloseButton size='sm' />
                            </Dialog.CloseTrigger>
                          </Dialog.Content>
                        </Dialog.Positioner>
                      </Portal>
                    </Dialog.Root>
                    <Button variant='outline'>Add To Wishlist</Button>
                  </HStack>
                  <Stack w={{ base: '390px', md: '800px' }}>
                    <Slider {...settings}>
                      {product?.images?.map((image, key) => (
                        <Center key={image.id}>
                          <Image
                            border='1px solid lightgray'
                            alt={`Carousel Image ${key + 1}`}
                            height='500px'
                            w='100%'
                            objectFit='contain'
                            src={image}
                          />
                        </Center>
                      ))}
                    </Slider>
                  </Stack>
                </Stack>

                <Stack pr={8}>
                  <Heading size='2xl'>{pageTitle}</Heading>

                  <Heading py={4} size='5xl'>
                    ₱ {product?.price}
                  </Heading>
                  <Flex>
                    <NumberInput.Root
                      value={quantity}
                      onValueChange={(e) => setQuantity(e.value)}
                      p={1}
                      border='1px solid lightgray'
                      borderRadius={4}
                      size='lg'
                      min={1}
                      max={50}
                      defaultValue='1'
                      spinOnPress={false}
                    >
                      <HStack gap='4'>
                        <NumberInput.DecrementTrigger asChild>
                          <IconButton colorPalette='blue' color='#fff'>
                            <PiMinus />
                          </IconButton>
                        </NumberInput.DecrementTrigger>
                        <NumberInput.ValueText textAlign='center' flex={1} />
                        <NumberInput.IncrementTrigger asChild>
                          <IconButton colorPalette='blue' color='#fff'>
                            <PiPlus />
                          </IconButton>
                        </NumberInput.IncrementTrigger>
                      </HStack>
                    </NumberInput.Root>
                  </Flex>

                  <Text>{product?.description}</Text>

                  <Flex gap={4}>
                    <Button
                      onClick={addToCart}
                      backgroundColor='#0030FF'
                      size='xl'
                    >
                      Add To Cart
                    </Button>
                  </Flex>
                </Stack>
              </SimpleGrid>
            )}
          </Card.Body>
        </Card.Root>
      </Stack>
    </>
  );
}
