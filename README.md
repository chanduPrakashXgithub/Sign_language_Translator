<!-- AUTO-GENERATED-CONTENT:START (STARTER) -->


2. **Start the project**

```shell
# move to the project folder and install all dependencies
yarn install
```

3. **Run the project on your local machine**

```shell
# run Next

yarn dev
```

4. **The project is live 🚀**

Your project is live and running at `http://localhost:3000`

You can edit the core program at `/pages/index.js`

# What's inside the project

## Extract the fingerpose data

uncomment the `<pre>` component

```js
<Image h="150px" objectFit="cover" id='emojimage'/>

// uncomment this
{/* <pre className="pose-data" color="white" style={{position: 'fixed', top: '150px', left: '10px'}} >Pose data</pre> */}

</Container>
```

uncomment the `estimatedGestures` data to change `'.pose-data'` innerHTML

```js
// document.querySelector('.pose-data').innerHTML =JSON.stringify(estimatedGestures.poseData, null, 2);
```

the `estimatedGestures` data will render on your screen.

# References & Libraries

- [Tensorflow JS](https://www.tensorflow.org/js) - A Library for ML in JS.

- [Handpose](https://github.com/tensorflow/tfjs-models/tree/master/handpose) - A lightweight ML pipeline consisting of two models: A palm detector and a hand-skeleton finger tracking model.

- [Fingerpose](https://github.com/andypotato/fingerpose) - A pose classifier for hand landmarks detected by TensorFlow.js Handpose's model.


If you want to learn more about Tensorflow JS and custom gesture handpose, please kindly check these amazing videos

- [Machine Learning with TensorFlow in JavaScript](https://www.youtube.com/watch?v=WIHZ7kjJ35o) - by [Jason Lengstorf](https://github.com/jlengstorf) and [Jason Mayes](https://github.com/jasonmayes)

<!-- AUTO-GENERATED-CONTENT:END -->
