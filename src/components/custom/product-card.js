import { Button, Image, Stack, Text } from '@chakra-ui/react';
import Link from 'next/link';

export default function ProductCard({ data }) {
  return (
    <Stack p={{ base: 0, md: 4 }} gap={0}>
      <Link
        href={`/${data.category}/${data.subcategory}/${data.slug}`}
        passHref
      >
        <Stack>
          <Image
            mb={{ base: 0, md: 6 }}
            alt={data.title}
            src={data.images[0]}
            width='100%'
            height={{ base: '150px', md: '300px' }}
            objectFit='contain'
          />
          <Text
            fontSize={{ base: '12px', md: '15px' }}
            color='#0030FF'
            fontWeight='semibold'
          >
            {data.title}
          </Text>
        </Stack>
      </Link>
      <Text fontSize='22px' mt={4} mb={2} fontWeight='700'>
        ₱{data.price}
      </Text>
      <Button mt='auto' bgColor='#0030FF' size={{ base: 'md', md: 'xl' }}>
        Add to Cart
      </Button>
    </Stack>
  );
}
