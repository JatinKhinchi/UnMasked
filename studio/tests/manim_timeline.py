from manim import *
class Timeline(Scene):
    def construct(self):
        self.camera.background_color = "#1b1410"
        line = NumberLine(x_range=[-2600, 1800, 400], length=11, include_numbers=False, color="#e8c78a")
        self.play(Create(line), run_time=1)
        events = [(-2600, "Mehrgarh"), (-2500, "Harappa"), (-1900, "Decline")]
        for yr, name in [(-2600, "2600 BCE"), (-1900, "1900 BCE"), (0, "0")]:
            x = line.n2p(yr)
            d = Dot(x, color="#ffc94d")
            t = Text(name, font="Inter", font_size=28, color="#fff8e6").next_to(d, UP)
            self.play(FadeIn(d, scale=1.5), Write(t), run_time=0.7)
        arrow = Arrow(line.n2p(-2600) + DOWN, line.n2p(-1900) + DOWN, color="#ffc94d", buff=0)
        self.play(GrowArrow(arrow), run_time=1)
        self.wait(0.5)
