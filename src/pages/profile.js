import {
  Avatar,
  Button,
  Card,
  Heading,
  Separator,
  SimpleGrid,
  Spinner,
  Stack,
  Text,
} from '@chakra-ui/react';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import CustomBreadcrumb from '@/components/custom/custom-breadcrumb';
import { supabase } from '@/helper/supabase';

export default function Profile() {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  const router = useRouter();

  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) {
      alert(`Error signing out: ${error.message}`);
    } else {
      router.push('/signin');
    }
  };

  useEffect(() => {
    const fetchUserProfile = async () => {
      try {
        setLoading(true);
        const {
          data: { user },
          error: userError,
        } = await supabase.auth.getUser();

        if (userError || !user) {
          console.error(userError);
          setLoading(false);
          return;
        }

        console.log(user);
        setUser(user);

        // Fetch profile data from your "profiles" table
        const { data, error } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .single();

        if (error) console.error(error);
        else setProfile(data);
      } catch (err) {
        console.error('Error fetching profile:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchUserProfile();
  }, []);

  if (loading) {
    return (
      <Stack align='center' justify='center' h='60vh'>
        <Spinner size='xl' color='blue.500' />
        <Text mt={3}>Loading profile...</Text>
      </Stack>
    );
  }

  if (!user) {
    return (
      <Stack align='center' justify='center' h='60vh'>
        <Text fontSize='lg'>You’re not signed in.</Text>
        <Link href='/signin' passHref>
          <Button colorPalette='blue'>Sign In</Button>
        </Link>
      </Stack>
    );
  }

  return (
    <>
      <Head>
        <title>Profile | SM Market Mapua</title>
        <meta name='description' content='User profile page' />
        <meta name='viewport' content='width=device-width, initial-scale=1' />
      </Head>

      <Stack gap={4} p={4}>
        <CustomBreadcrumb data={{ root: 'home', first: 'profile' }} />

        <Heading size='3xl' color='#0030FF'>
          My Profile
        </Heading>

        <SimpleGrid maxW='600px' columns={{ base: 1, md: 1 }} gap={6}>
          <Card.Root>
            <Card.Body>
              <Stack gap={4}>
                <Stack align='center' gap={0}>
                  <Avatar.Root size='2xl'>
                    <Avatar.Image />
                  </Avatar.Root>
                  <Heading fontSize='32px' mt={4}>
                    {user?.user_metadata.display_name || 'No name provided'}
                  </Heading>
                  <Text mt={2} color='gray.600' fontSize='sm'>
                    {user.email.toLowerCase()}
                  </Text>
                  <Text color='gray.600' fontSize='sm'>
                    {user?.user_metadata.phone.toLowerCase()}
                  </Text>
                </Stack>
                <Separator my={4} />
                <Stack>
                  <Text fontWeight='bold'>Gender:</Text>
                  <Text>{user?.user_metadata.gender || 'Not specified'}</Text>
                </Stack>

                <Stack>
                  <Text fontWeight='bold'>Address:</Text>
                  <Text>{profile?.address || 'No address added'}</Text>
                </Stack>

                <Stack>
                  <Text fontWeight='bold'>Shipping Details:</Text>
                  <Text>{profile?.shipping_details || 'No shipping info'}</Text>
                </Stack>
                <Separator my={4} />
                <Button
                  size='xl'
                  colorPalette='red'
                  variant='outline'
                  onClick={handleLogout}
                >
                  Logout
                </Button>
              </Stack>
            </Card.Body>
          </Card.Root>
        </SimpleGrid>
      </Stack>
    </>
  );
}
