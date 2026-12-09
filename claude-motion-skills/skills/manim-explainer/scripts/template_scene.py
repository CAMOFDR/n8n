"""Starter Manim scene. Render preview:  manim -ql template_scene.py Main
Vertical final:  manim -qh -r 1080,1920 --fps 30 template_scene.py Main"""
from manim import *

BG, INK, ACCENT = "#F4EFE6", "#1B1B1B", "#D7263D"  # "paper" look
config.background_color = BG


class Main(Scene):
    def construct(self):
        title = Text("Pythagoras", color=INK, weight=BOLD).scale(1.1).to_edge(UP, buff=0.8)
        self.play(Write(title), run_time=1.2)

        # right triangle with sides 3, 4, 5
        a, b = 3 * 0.6, 4 * 0.6
        tri = Polygon(ORIGIN, RIGHT * b, RIGHT * b + UP * a, color=INK, stroke_width=6)
        tri.move_to(ORIGIN)
        self.play(Create(tri), run_time=1.0)

        labels = VGroup(
            Text("a", color=INK).next_to(tri, RIGHT),
            Text("b", color=INK).next_to(tri, DOWN),
            Text("c", color=ACCENT).move_to(tri.get_center() + UL * 0.6),
        )
        self.play(LaggedStart(*[FadeIn(l, shift=UP * 0.2) for l in labels], lag_ratio=0.3))
        self.wait(0.6)

        # live counter driven by a ValueTracker
        t = ValueTracker(0)
        num = always_redraw(lambda: Text(f"{t.get_value():.0f}", color=ACCENT)
                            .scale(1.4).to_edge(DOWN, buff=1.0))
        self.add(num)
        self.play(t.animate.set_value(25), run_time=1.5, rate_func=smooth)

        formula = Text("a² + b² = c²", color=INK).scale(1.2).to_edge(DOWN, buff=1.0)
        self.play(ReplacementTransform(num, formula))
        self.play(Circumscribe(formula, color=ACCENT))
        self.wait(1)
