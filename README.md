# Face Generator

<p align="center">
  <a href="https://shehzad3684.github.io/Face-Generator/" target="_blank" rel="noopener">
    Click here to open the Live Demo in a new tab
  </a>
</p>

<p align="center">
  <img src="DCGAN.png" alt="DCGAN architecture" width="55%">
</p>

## About the Project

Face Generator is a deep learning project that creates realistic human faces using a Deep Convolutional Generative Adversarial Network, also known as DCGAN. The project has two parts:

1. A set of Python scripts that build and train the DCGAN model on the CelebA face dataset.
2. A website that shows how the model works, displays the generated faces, and lets visitors try a small classification game in the browser.

The goal of the project is simple. Two neural networks compete against each other, and through this competition the model slowly learns to draw faces that look like real people, even though every face it produces belongs to a person who does not exist.

## How It Works

A GAN is made of two networks that play a game against each other:

* **The Generator** takes a vector of random noise and tries to turn it into a fake face image.
* **The Discriminator** looks at an image and tries to decide if it is a real photo from the dataset or a fake one produced by the generator.

Every time the discriminator gets better at spotting fakes, the generator gets better at fooling it. Over many training rounds, this back and forth pushes the generator to produce images that are good enough to trick the discriminator, and those images look like real human faces.

In this project both networks are convolutional neural networks, which is what makes it a DCGAN instead of a plain GAN. The model was trained on the CelebA dataset, a large collection of celebrity face photos.

## What You Will Find on the Website

* **Image Generation:** an interactive page where you can generate new faces.
* **Algorithm:** a simple explanation of how the DCGAN training process works.
* **Results:** real samples produced by the trained model, including a gif of the faces improving during training.
* **Classification Challenge:** a small neural network that runs entirely in your browser and tries to guess whether a face is real or generated. You can play against it.

## Project Structure

```
Face-Generator/
├── index.html          # The website itself
├── app.py              # A small Flask server that serves the website
├── main.py             # Entry point for training or testing the model
├── model.py            # The DCGAN model, generator and discriminator
├── Face_Generator_Kaggle.ipynb   # Kaggle notebook that trains the model step by step
├── ops.py              # Helper operations used by the model
├── utils.py            # Utility functions for saving images and logging
├── download.py         # Script to download and prepare the CelebA dataset
├── js/                 # Browser side code, including a tiny neural network
├── css/                # Styles for the website
├── img/                # Generated face samples and site images
├── assets/             # Training curves and sample outputs
└── videos/             # Videos of the training progress
```

## How to View the Website

The easiest way is to open the live demo linked at the top of this file. If you prefer to run it locally:

1. Clone the repository:

```bash
git clone https://github.com/Shehzad3684/Face-Generator.git
cd Face-Generator
```

2. Open `index.html` directly in your browser, or serve it with Flask:

```bash
pip install flask
python app.py
```

Then visit `http://localhost:5000` in your browser.

## How to Train the Model

The training code uses an older version of TensorFlow (1.x) and Python with SciPy. If you want to retrain the model yourself:

1. Download the CelebA dataset:

```bash
python download.py
```

2. Start training:

```bash
python main.py --dataset celebA --input_height=108 --train --crop
```

3. To generate faces from a trained checkpoint:

```bash
python main.py --dataset celebA --input_height=108 --crop
```

Training saves sample images and checkpoints while it runs, so you can watch the faces slowly improve round after round.

### Training on Kaggle

If you do not want to set up a GPU environment yourself, the repository includes `Face_Generator_Kaggle.ipynb`, a ready to run Kaggle notebook with a full setup guide inside. Open a new notebook on Kaggle, import the file, switch the accelerator to a GPU and run the cells from top to bottom. It uses modern TensorFlow 2, downloads the CelebA dataset automatically and saves sample faces and checkpoints as it trains.

## Results

Below are some examples of what the model learned to produce. The images start out as pure noise and gradually turn into faces as training goes on.

<p align="center">
  <img src="assets/training.gif" alt="Training progress" width="45%">
</p>

## Technologies Used

* Python and TensorFlow for building and training the DCGAN
* ConvNetJS for the classification challenge that runs in the browser
* HTML, CSS and JavaScript for the website
* Flask to serve the site locally
* CelebA dataset for training

## Credits

This project is based on the well known DCGAN implementation by Carsten ND, and the CelebA dataset from the Chinese University of Hong Kong. Thanks to everyone who shares their research code openly, projects like this are a great way to learn how generative models work.

## License

This project is released under the MIT License. See the [LICENSE](LICENSE) file for details.
