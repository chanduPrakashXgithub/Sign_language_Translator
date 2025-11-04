import React, { useRef, useState, useEffect } from "react"
import Link from "next/link"
import * as tf from "@tensorflow/tfjs"
import * as handpose from "@tensorflow-models/handpose"
import Webcam from "react-webcam"
import { drawHand } from "../components/handposeutil"
import * as fp from "fingerpose"
import Handsigns from "../components/handsigns"

import {
  Text,
  Heading,
  Button,
  Textarea,
  NumberInput,
  NumberInputField,
  NumberInputStepper,
  NumberIncrementStepper,
  NumberDecrementStepper,
  Progress,
  Image,
  Stack,
  Container,
  Box,
  VStack,
  ChakraProvider,
} from "@chakra-ui/react"

import { Signimage, Signpass } from "../components/handimage"
import Metatags from "../components/metatags"

// import "../styles/App.css"

// import "@tensorflow/tfjs-backend-webgl"

import { RiCameraFill, RiCameraOffFill } from "react-icons/ri"

export default function Home() {
  const webcamRef = useRef(null)
  const canvasRef = useRef(null)

  const [camState, setCamState] = useState("on")

  const [sign, setSign] = useState(null)
  const [transcript, setTranscript] = useState("")

  // delay (seconds) before appending detected letter — editable in UI
  const [delaySeconds, setDelaySeconds] = useState(10)

  // pending scheduled letters: {letter, dueAt, timeoutId}
  const [pending, setPending] = useState([])
  const intervalRef = useRef(null)
  const pendingRef = useRef(pending)
  const delayRef = useRef(delaySeconds)
  const [attempts, setAttempts] = useState("")
  // lastAttemptRef stores { detected, ts }
  const lastAttemptRef = useRef({ detected: null, ts: 0 })
  // wrong gesture hold handling: record only if held for 3s
  const wrongHoldRef = useRef({ detected: null, timeoutId: null })

  let signList = []
  let currentSign = 0

  let gamestate = "started"

  // let net;

  async function runHandpose() {
    const net = await handpose.load()
    _signList()

    // window.requestAnimationFrame(loop);

    setInterval(() => {
      detect(net)
    }, 150)
  }

  function _signList() {
    signList = generateSigns()
  }

  function shuffle(a) {
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
        ;[a[i], a[j]] = [a[j], a[i]]
    }
    return a
  }

  function generateSigns() {
    const password = shuffle(Signpass)
    return password
  }

  async function detect(net) {
    // Check data is available
    if (
      typeof webcamRef.current !== "undefined" &&
      webcamRef.current !== null &&
      webcamRef.current.video.readyState === 4
    ) {
      // Get Video Properties
      const video = webcamRef.current.video
      const videoWidth = webcamRef.current.video.videoWidth
      const videoHeight = webcamRef.current.video.videoHeight

      // Set video width
      webcamRef.current.video.width = videoWidth
      webcamRef.current.video.height = videoHeight

      // Set canvas height and width
      canvasRef.current.width = videoWidth
      canvasRef.current.height = videoHeight

      // Make Detections
      const hand = await net.estimateHands(video)

      if (hand.length > 0) {
        //loading the fingerpose model
        const GE = new fp.GestureEstimator([
          fp.Gestures.ThumbsUpGesture,
          Handsigns.aSign,
          Handsigns.bSign,
          Handsigns.cSign,
          Handsigns.dSign,
          Handsigns.eSign,
          Handsigns.fSign,
          Handsigns.gSign,
          Handsigns.hSign,
          Handsigns.iSign,
          Handsigns.jSign,
          Handsigns.kSign,
          Handsigns.lSign,
          Handsigns.mSign,
          Handsigns.nSign,
          Handsigns.oSign,
          Handsigns.pSign,
          Handsigns.qSign,
          Handsigns.rSign,
          Handsigns.sSign,
          Handsigns.tSign,
          Handsigns.uSign,
          Handsigns.vSign,
          Handsigns.wSign,
          Handsigns.xSign,
          Handsigns.ySign,
          Handsigns.zSign,
        ])

        const estimatedGestures = await GE.estimate(hand[0].landmarks, 6.5)
        // document.querySelector('.pose-data').innerHTML =JSON.stringify(estimatedGestures.poseData, null, 2);

        if (gamestate === "started") {
          document.querySelector("#app-title").innerText =
            "Make a 👍 gesture with your hand to start"
        }

        if (
          estimatedGestures.gestures !== undefined &&
          estimatedGestures.gestures.length > 0
        ) {
          const confidence = estimatedGestures.gestures.map(p => p.confidence)
          const maxConfidence = confidence.indexOf(
            Math.max.apply(undefined, confidence)
          )

          //setting up game state, looking for thumb emoji
          if (
            estimatedGestures.gestures[maxConfidence].name === "thumbs_up" &&
            gamestate !== "played"
          ) {
            _signList()
            gamestate = "played"
            document.getElementById("emojimage").classList.add("play")
            document.querySelector(".tutor-text").innerText =
              "make a hand gesture based on letter shown below"
          } else if (gamestate === "played") {
            document.querySelector("#app-title").innerText = ""

            //looping the sign list
            if (currentSign === signList.length) {
              _signList()
              currentSign = 0
              return
            }

            // console.log(signList[currentSign].src.src)

            //game play state

            if (
              typeof signList[currentSign].src.src === "string" ||
              signList[currentSign].src.src instanceof String
            ) {
              document
                .getElementById("emojimage")
                .setAttribute("src", signList[currentSign].src.src)

              if (
                signList[currentSign].alt ===
                estimatedGestures.gestures[maxConfidence].name
              ) {
                // correct match: schedule transcript append
                const matchedLetter = signList[currentSign].alt

                if (!pendingRef.current.find(p => p.letter === matchedLetter)) {
                  const dueAt = Date.now() + delayRef.current * 1000
                  const t = setTimeout(() => {
                    setTranscript(prev => (prev ? prev + " " : "") + matchedLetter)
                    setPending(prev => {
                      const next = prev.filter(x => x.letter !== matchedLetter)
                      pendingRef.current = next
                      return next
                    })
                  }, delayRef.current * 1000)

                  setPending(prev => {
                    const next = [...prev, { letter: matchedLetter, dueAt, timeoutId: t }]
                    pendingRef.current = next
                    return next
                  })
                }

                // clear any pending wrong-gesture timer
                if (wrongHoldRef.current && wrongHoldRef.current.timeoutId) {
                  clearTimeout(wrongHoldRef.current.timeoutId)
                  wrongHoldRef.current = { detected: null, timeoutId: null }
                }

                currentSign++
              } else {
                // wrong (not matching expected). Record only if held for 3 seconds.
                const detected = estimatedGestures.gestures[maxConfidence].name

                if (wrongHoldRef.current.detected === detected) {
                  // already waiting to record
                } else {
                  if (wrongHoldRef.current.timeoutId) {
                    clearTimeout(wrongHoldRef.current.timeoutId)
                  }

                  const t = setTimeout(() => {
                    setAttempts(prev => (prev ? prev + " " : "") + detected)
                    wrongHoldRef.current = { detected: null, timeoutId: null }
                  }, 3000)

                  wrongHoldRef.current = { detected, timeoutId: t }
                }
              }

              setSign(estimatedGestures.gestures[maxConfidence].name)
            }
          } else if (gamestate === "finished") {
            return
          }
        }
      }
      // Draw hand lines
      const ctx = canvasRef.current.getContext("2d")
      drawHand(hand, ctx)
    }
  }

  //   if (sign) {
  //     console.log(sign, Signimage[sign])
  //   }

  useEffect(() => {
    runHandpose()
    // start an interval to trigger re-renders for countdown display
    intervalRef.current = setInterval(() => {
      // dummy update to re-render — update pending state reference without changing array
      setPending(prev => (prev.length ? [...prev] : prev))
    }, 500)

    // cleanup on unmount: clear pending timeouts and interval
    return () => {
      // clear timeouts using ref (latest pending)
      pendingRef.current.forEach(p => clearTimeout(p.timeoutId))
      // clear wrong-hold timer
      if (wrongHoldRef.current && wrongHoldRef.current.timeoutId) {
        clearTimeout(wrongHoldRef.current.timeoutId)
      }
      // clear interval
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
  }, [])

  // keep refs in sync when state changes
  useEffect(() => {
    pendingRef.current = pending
  }, [pending])

  useEffect(() => {
    delayRef.current = delaySeconds
  }, [delaySeconds])

  function turnOffCamera() {
    if (camState === "on") {
      setCamState("off")
    } else {
      setCamState("on")
    }
  }

  return (
    <ChakraProvider>
      <Metatags />
      <Box bgColor="#5784BA">
        <Container centerContent maxW="xl" height="100vh" pt="0" pb="0">
          <VStack spacing={4} align="center">
            <Box h="20px"></Box>
            <Heading
              as="h3"
              size="md"
              className="tutor-text"
              color="black"
              textAlign="center"
            ></Heading>
            <Box h="20px"></Box>
          </VStack>

          <Heading
            as="h1"
            size="lg"
            id="app-title"
            color="black"
            textAlign="center"
          >
            🧙‍♀️ Adative ELearning shell - Sign Language Translator 🧙‍♂️
          </Heading>

          <Box id="webcam-container">
            {camState === "on" ? (
              <Webcam id="webcam" ref={webcamRef} />
            ) : (
              <div id="webcam" background="black"></div>
            )}

            {sign ? (
              <div
                style={{
                  position: "absolute",
                  marginLeft: "auto",
                  marginRight: "auto",
                  right: "calc(50% - 50px)",
                  bottom: 100,
                  textAlign: "-webkit-center",
                }}
              >
                <Text color="black" fontSize="sm" mb={1}>
                  detected gestures
                </Text>
                <img
                  alt="signImage"
                  src={
                    Signimage[sign]?.src
                      ? Signimage[sign].src
                      : "/loveyou_emoji.svg"
                  }
                  style={{
                    height: 30,
                  }}
                />
              </div>
            ) : (
              " "
            )}
          </Box>

          <canvas id="gesture-canvas" ref={canvasRef} style={{}} />

          <Box
            id="singmoji"
            style={{
              zIndex: 9,
              position: "fixed",
              top: "50px",
              right: "30px",
            }}
          ></Box>

          <Image h="150px" objectFit="cover" id="emojimage" />
          {/* <pre className="pose-data" color="white" style={{position: 'fixed', top: '150px', left: '10px'}} >Pose data</pre> */}
        </Container>

        <Stack id="start-button" spacing={4} direction="row" align="center">
          <Button
            leftIcon={
              camState === "on" ? (
                <RiCameraFill size={20} />
              ) : (
                <RiCameraOffFill size={20} />
              )
            }
            onClick={turnOffCamera}
            colorScheme="orange"
          >
            Camera
          </Button>
          <Link href="/learn" passHref>
            <Button as="a" colorScheme="teal">
              Learn Gestures
            </Button>
          </Link>
        </Stack>
        <Container maxW="xl" centerContent mt={4}>
          <Box width="100%">
            <Text color="black" mb={2}>
              Delay before appending (seconds):
            </Text>
            <NumberInput
              value={delaySeconds}
              min={1}
              max={60}
              onChange={(_, val) => setDelaySeconds(Number(val))}
              width="120px"
              mb={3}
            >
              <NumberInputField />
              <NumberInputStepper>
                <NumberIncrementStepper />
                <NumberDecrementStepper />
              </NumberInputStepper>
            </NumberInput>

            {pending.length > 0 && (
              <Box mb={3}>
                <Text color="black" mb={2}>
                  Pending letters:
                </Text>
                {pending.map(p => {
                  const remainingMs = Math.max(0, p.dueAt - Date.now())
                  const remainingSec = Math.ceil(remainingMs / 1000)
                  const totalMs = Math.max(1, delaySeconds * 1000)
                  const progress = Math.min(100, Math.round(((totalMs - remainingMs) / totalMs) * 100))
                  return (
                    <Box key={p.letter} mb={2}>
                      <Text color="black">{p.letter} — in {remainingSec}s</Text>
                      <Progress value={progress} size="sm" colorScheme="orange" />
                    </Box>
                  )
                })}
              </Box>
            )}

            <Text color="black" mb={2}>
              Attempted symbols (what you tried before getting the correct gesture):
            </Text>
            <Textarea
              value={attempts}
              onChange={e => setAttempts(e.target.value)}
              placeholder="Your attempted symbols will be logged here..."
              size="sm"
              height="80px"
              mb={3}
              bg="transparent"
              color="black"
            />

            <Text color="black" mb={2}>
              Translated text (will appear after delay):
            </Text>
            <Textarea
              value={transcript}
              onChange={e => setTranscript(e.target.value)}
              placeholder="Translated letters will appear here..."
              size="sm"
              height="120px"
              bg="transparent"
              color="black"
            />
          </Box>
        </Container>
      </Box>
    </ChakraProvider>
  )
}
