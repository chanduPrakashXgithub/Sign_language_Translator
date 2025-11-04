import React from "react"
import {
    Box,
    Grid,
    Heading,
    Image,
    Container,
    Text,
    ChakraProvider,
    Button,
} from "@chakra-ui/react"
import Link from "next/link"
import { Signimage } from "../components/handimage"

export default function Learn() {
    return (
        <ChakraProvider>
            <Box bgColor="#222" minH="100vh" color="white" py={8}>
                <Container maxW="6xl">
                    <Heading mb={4}>Learn ASL Gestures</Heading>
                    <Link href="/" passHref>
                        <Button as="a" mb={4} colorScheme="orange">
                            Back to App
                        </Button>
                    </Link>

                    <Grid templateColumns="repeat(auto-fit, minmax(120px, 1fr))" gap={6}>
                        {Object.keys(Signimage).map(k => {
                            const src = Signimage[k] && Signimage[k].src ? Signimage[k].src : Signimage[k]
                            return (
                                <Box key={k} textAlign="center" p={3} borderRadius="md" bg="#111">
                                    <Image src={src} alt={k} boxSize="100px" objectFit="contain" mx="auto" />
                                    <Text mt={2} fontWeight="bold">{k}</Text>
                                </Box>
                            )
                        })}
                    </Grid>
                </Container>
            </Box>
        </ChakraProvider>
    )
}
