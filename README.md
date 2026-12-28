<a href="https://sydeloria.github.io/Ego360-Bench/"><img src=".github/images/ego360.jpg" width="100%" alt="Ego360-Bench — From Tunnel Vision to All-Around First-Person Video Understanding"></a>

<p align="center">
  Yao Zhang<sup>1,2,8</sup> &nbsp; Shijie Lian<sup>3,2,8</sup> &nbsp; Bin Yu<sup>4,2,8</sup> &nbsp; Haishan Liu<sup>5,2,8</sup> &nbsp; Changti Wu<sup>6,2,8</sup> &nbsp; Hang Yuan<sup>2,8</sup> &nbsp; Xiaopeng Lin<sup>8</sup> &nbsp; Ruoqi Yang<sup>2,8</sup> &nbsp; Zubin Zheng<sup>8</sup> &nbsp; Haoyang Ge<sup>2,8</sup> &nbsp; Feiyang Xu<sup>8</sup> &nbsp; Ziyi Zhang<sup>8</sup> &nbsp; Kai Hu<sup>8</sup> &nbsp; Yichao Du<sup>8</sup> &nbsp; Zhirui Zhang<sup>8</sup> &nbsp; Zhaoyang Zeng<sup>8</sup> &nbsp; Jingdong Wang<sup>2,8</sup> &nbsp; Yu Wu<sup>1,†</sup> &nbsp; Kai Chen<sup>2,7,8,†</sup>
</p>

<p align="center">
  <sub><sup>1</sup>Wuhan University · <sup>2</sup>Zhongguancun Academy · <sup>3</sup>Huazhong University of Science and Technology · <sup>4</sup>Harbin Institute of Technology · <sup>5</sup>Nanjing University · <sup>6</sup>East China Normal University · <sup>7</sup>Zhongguancun Institute of Artificial Intelligence · <sup>8</sup>DeepCybo · <sup>9</sup>SCUT</sub>
</p>

<p align="center">
  <img src=".github/images/paper-button.png" width="100" alt="Paper · Coming soon" title="Paper · Coming soon">
  <a href="docs/" title="Website source"><img src=".github/images/code-button.png" width="100" alt="Website source" title="Website source"></a>
  <img src=".github/images/hf-button.png" width="100" alt="Hugging Face · Coming soon" title="Hugging Face · Coming soon">
  <img src=".github/images/x-button.png" width="100" alt="X post · Coming soon" title="X post · Coming soon">
</p>

<p align="center">
  <a href="https://sydeloria.github.io/Ego360-Bench/#explore"><strong>Explore in 360°</strong></a>
  &nbsp; · &nbsp;
  <a href="https://sydeloria.github.io/Ego360-Bench/#challenge"><strong>Take the challenge</strong></a>
  &nbsp; · &nbsp;
  <a href="#run-locally">Run locally</a>
</p>

**Can you find the wok without turning your head?** In the opening kitchen scene, a 110° forward view shows the counter and window. Turn right and the covered wok comes into view.

**Ego360-Bench** evaluates how multimodal models understand first-person video. Different views of the same moment help separate the effects of limited field of view and projection distortion. Across frames, the benchmark tests whether models can track motion and judge how far an activity has progressed.

## One moment, four views

<a href="https://sydeloria.github.io/Ego360-Bench/#explore"><img src=".github/images/views.jpg" width="100%" alt="The same kitchen sink shown as a sphere, an inside view, a flat equirectangular panorama and a little planet"></a>

[Open the explorer](https://sydeloria.github.io/Ego360-Bench/#explore) and drag the sphere to look around. Double-click or double-tap a detail to step inside. Switch to **Flat ERP** to see the full panorama or **Planet** to look down at the space around you.

## Take the challenge

Try four interactive examples. Each question reveals the answer and the visual evidence behind it.

| Skill | What to look for |
| --- | --- |
| **Perception** | Which appliance is above the covered wok? |
| **Spatial reasoning** | Which way would you turn to match a second view? |
| **Motion** | Which wrist moves toward the desk in the final frame? |
| **Activity** | How much of the fruit-washing task can you confirm from three moments? |

**[Start the four-question challenge →](https://sydeloria.github.io/Ego360-Bench/#challenge)**

## Run locally

The [interactive site](docs/) runs in a browser with no build step. Run this command from the repository root.

```bash
python3 -m http.server 8000 --bind 127.0.0.1 --directory docs
```

Open [localhost:8000](http://localhost:8000/) in your browser.
