---
title: 把一场雨装进终端
cover: https://raw.githubusercontent.com/soapsama7/soapsama7.github.io/723e2433afebc9d2ce60a69108b64ca2e04e9a73/public/images/articles/rain-window/density.svg
published: 2026-12-23
description: 用几行 Python 画一扇下雨的窗，从一滴雨开始，慢慢让整座城市湿起来。
tags: [Python, 小实验]
---

## 一扇黑色的窗

雨刚开始下的时候，窗玻璃上的水迹很容易数清。先是一粒，隔了好久，又有一粒落在它旁边。再过几分钟，就只能看见路灯被拉成一道道细长的线。

如果把终端当成这扇窗，只用空格和标点，能把这段变化写出来吗？

![三种不同雨势下的窗格](https://raw.githubusercontent.com/soapsama7/soapsama7.github.io/723e2433afebc9d2ce60a69108b64ca2e04e9a73/public/images/articles/rain-window/density.svg)

### 先画一行

打开 Python 3，试试下面这几行。每个位置都有一次独立的机会落下一滴雨。

```python
import random

row = "".join("|" if random.random() < 0.12 else " " for _ in range(48))
print("│" + row + "│")
```

两边的竖线是窗框。中间的 48 个位置，平均会出现大约 6 滴雨。偶尔挤在一起，偶尔空出很长一段，反而比每隔八格放一滴更像窗外。

### 一行里会有多少滴雨？

设每个位置落雨的概率为 $p=0.12$，把一行里的雨滴总数记作 $X$。每个位置独立抽一次，48 个位置加在一起，期望值就是

$$
\mathbb{E}[X] = 48 \times 0.12 = 5.76
$$

那一整行都没有雨的概率呢？一个位置留空的概率是 $1-p$，连续 48 次都留空的概率是

$$
P(X=0)=(1-p)^{48}=0.88^{48}\approx 0.22\%
$$

> [!NOTE]
> 5.76 是许多行的平均值。单独看某一行，雨滴数永远是整数。

## 让雨落下来

先想象在纸上画了十二条横线。每隔十分之一秒，把最下面那条擦掉，在最上面补一条。其余各行顺着往下挪一格，眼睛就会把连续的画面连起来。

这里可以用 Python 的双端队列 `deque`。给它设置长度上限后，从左边加入一行，最右边的旧行就会自动离开。

![新的雨滴从队首进入，旧的一行从队尾离开](https://raw.githubusercontent.com/soapsama7/soapsama7.github.io/723e2433afebc9d2ce60a69108b64ca2e04e9a73/public/images/articles/rain-window/queue.svg)

### 三种雨势

| 窗外 | 落点概率 | 符号 |
| --- | --- | --- |
| 零星小雨 | 4% | · |
| 连绵细雨 | 10% | ╎ |
| 一阵急雨 | 20% | │ |

保留旧行会带来一个小惊喜。雨势改变时，窗户上方已经下起大雨，下方还有几滴小雨没落完。

> [!TIP]
> 想看清每一行是怎么移动的，可以把下面的 `sleep(0.1)` 改成 `sleep(0.5)`，让雨慢下来。

## 完整的小程序

把下面的代码保存为 `rain.py`，在支持 ANSI 转义序列的终端里运行。程序大约十二秒后结束。

```python
from collections import deque
from random import random
from time import sleep

WIDTH = 48
HEIGHT = 12
WEATHER = [
    (0.04, "·"),
    (0.10, "╎"),
    (0.20, "│"),
    (0.04, "·"),
]


def make_row(chance, drop):
    return "".join(
        drop if random() < chance else " "
        for _ in range(WIDTH)
    )


def show(rows):
    print("┌" + "─" * WIDTH + "┐")
    for row in rows:
        print("│" + row + "│")
    print("└" + "─" * WIDTH + "┘", flush=True)


def main():
    rows = deque([" " * WIDTH] * HEIGHT, maxlen=HEIGHT)
    show(rows)
    for chance, drop in WEATHER:
        for _ in range(30):
            sleep(0.1)
            rows.appendleft(make_row(chance, drop))
            print(f"\033[{HEIGHT + 2}A", end="")
            show(rows)


if __name__ == "__main__":
    main()
```

在 Windows PowerShell 里，进入保存文件的目录后运行以下命令。

```powershell
py rain.py
```

在 Linux 或 macOS 的终端里可以这样运行。

```bash
python3 rain.py
```

### 为什么窗框不会往下跑

每次打印完窗框，光标停在下一行的开头。下一帧开始前，程序先让光标向上移动十四行，正好回到窗框左上角。十二行是窗内的雨，另外两行是上下窗框。

> [!WARNING]
> 如果画面错位，先试着把终端拉宽一些。只要有一行自动换行，光标实际走过的距离就比程序计算的多了。

---

## 雨停以后

最后还可以试着把第四段的概率改成零。新的一行会完全空白，之前落下的雨还会继续走完剩下的路。

> 第十二帧过后，窗里什么都没有了。只剩下一圈细细的边框，像一张洗完晾起来的照片。
