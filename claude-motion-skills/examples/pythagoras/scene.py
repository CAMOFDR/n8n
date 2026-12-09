"""Vertical Arabic explainer: a visual proof of Pythagoras, cut to the music's bars.

  python beat_map.py music.wav --fps 30 --out beats.json
  BEATS=beats.json manim -qh -r 1080,1920 --fps 30 scene.py Pythagoras
"""
import json
import os

from manim import *

config.frame_height = 16
config.frame_width = 9

BG, INK, MUTED = "#F4EFE6", "#1B1B1B", "#6B645A"
C_COL, A_COL, B_COL, TRI = "#D7263D", "#2E86AB", "#F4A259", "#3D5A50"
AR = "Noto Kufi Arabic"
config.background_color = BG

timing = json.load(open(os.environ.get("BEATS", "beats.json")))
BARS = timing["downbeats"]["seconds"]
BEATS = timing["beats"]["seconds"]

# geometry: big square of side L = a + b
A, B = 2.6, 4.4
L = A + B
X0, Y0 = -L / 2, -L / 2 - 0.9


def P(x, y):
    return np.array([X0 + x, Y0 + y, 0])


# each triangle: [right-angle vertex, end of leg a, end of leg b]
ARR1 = [  # four corners -> tilted c-square in the middle
    [P(0, 0), P(A, 0), P(0, B)],
    [P(L, 0), P(L, A), P(A, 0)],
    [P(L, L), P(L - A, L), P(L, A)],
    [P(0, L), P(0, L - A), P(L - A, L)],
]
ARR2 = [  # two rectangles -> a-square + b-square left free
    [P(A, A), P(A, 0), P(L, A)],
    [P(L, 0), P(L, A), P(A, 0)],
    [P(A, L), P(0, L), P(A, A)],
    [P(0, A), P(A, A), P(0, L)],
]


def ar(text, size=0.95, color=INK, weight=NORMAL):
    return Text(text, font=AR, color=color, weight=weight).scale(size)


def latin(text, size=1.0, color=INK):
    return Text(text, font="DejaVu Serif", color=color).scale(size)


class Pythagoras(Scene):
    def at(self, t):
        """Hold until absolute time t (seconds) so the next action lands on the music."""
        dt = t - self.renderer.time
        if dt > 1 / 60:
            self.wait(dt)

    def bar(self, i):
        return BARS[i] if i < len(BARS) else BARS[-1] + 2.0 * (i - len(BARS) + 1)

    def beats_in(self, t0, t1):
        return [b for b in BEATS if t0 - 1e-3 <= b < t1 - 1e-3]

    def caption(self, old, new):
        if new.width > 7.4:  # keep 8% side margins on a 9-unit-wide vertical frame
            new.scale_to_fit_width(7.4)
        new.move_to(UP * 6.0)
        if old is None:
            return FadeIn(new, shift=UP * 0.3)
        return AnimationGroup(FadeOut(old, shift=UP * 0.3), FadeIn(new, shift=UP * 0.3))

    def construct(self):
        # ---- bar 0-1: hook --------------------------------------------------------
        q = ar("لماذا؟", 2.2, weight=BOLD).move_to(UP * 2.2)
        f = latin("a² + b² = c²", 1.6).next_to(q, DOWN, buff=0.8)
        sub = ar("برهان بالصور… بدون حسابات", 0.75, MUTED).next_to(f, DOWN, buff=0.9)
        self.play(FadeIn(q, scale=1.3), run_time=0.45)
        self.at(BEATS[2] if len(BEATS) > 2 else 1.0)
        self.play(Write(f), run_time=0.9)
        self.play(FadeIn(sub, shift=UP * 0.2), run_time=0.4)
        for b in self.beats_in(self.renderer.time, self.bar(2)):
            self.at(b)
            self.play(f.animate(rate_func=there_and_back).scale(1.06), run_time=0.25)
        self.at(self.bar(2))

        # ---- bar 2-3: the triangle -----------------------------------------------
        self.play(FadeOut(VGroup(q, f, sub), shift=UP * 0.5), run_time=0.35)
        cap = ar("مثلث قائم الزاوية", 1.0, weight=BOLD)
        self.play(self.caption(None, cap), run_time=0.4)
        tri = Polygon(*[v + LEFT * 0 for v in ARR1[0]], color=INK, stroke_width=6,
                      fill_color=TRI, fill_opacity=0.9).scale(1.25).move_to(DOWN * 0.6)
        self.play(DrawBorderThenFill(tri), run_time=0.9)
        va, vb, vr = tri.get_vertices()[1], tri.get_vertices()[2], tri.get_vertices()[0]
        la = latin("a", 1.1, A_COL).next_to((vr + va) / 2, DOWN, buff=0.3)
        lb = latin("b", 1.1, B_COL).next_to((vr + vb) / 2, LEFT, buff=0.3)
        lc = latin("c", 1.1, C_COL).move_to((va + vb) / 2 + UR * 0.45)
        corner = RightAngle(Line(vr, va), Line(vr, vb), length=0.35, color=BG, stroke_width=4)
        self.at(self.bar(3))
        self.play(LaggedStart(*[FadeIn(m, scale=1.4) for m in (la, lb, lc, corner)], lag_ratio=0.25),
                  run_time=1.0)
        self.play(Indicate(lc, color=C_COL, scale_factor=1.5), run_time=0.6)
        self.at(self.bar(4))

        # ---- bar 4-5: four copies -> c² in the middle -----------------------------
        self.play(FadeOut(VGroup(la, lb, lc, corner)), self.caption(cap, cap2 := ar("ضع أربع نسخ داخل مربع", 1.0, weight=BOLD)),
                  run_time=0.4)
        frame_sq = Square(L, color=INK, stroke_width=6).move_to(P(L / 2, L / 2))
        tris = VGroup(*[Polygon(*v, color=INK, stroke_width=4, fill_color=TRI, fill_opacity=0.9)
                        for v in ARR1])
        self.play(ReplacementTransform(tri, tris[0]), Create(frame_sq), run_time=0.6)
        rest = self.beats_in(self.renderer.time, self.bar(5))[:3]
        for k, b in zip(range(1, 4), rest):
            self.at(b)
            self.play(FadeIn(tris[k], scale=0.6), run_time=0.3)
        self.at(self.bar(5))
        c_sq = Polygon(*[ARR1[i][1] for i in range(4)], stroke_width=0, fill_color=C_COL, fill_opacity=0.85)
        c_lab = latin("c²", 1.6, BG).move_to(c_sq)
        self.play(self.caption(cap2, cap3 := ar("الفراغ في الوسط = c²", 1.0, weight=BOLD)),
                  FadeIn(c_sq), Write(c_lab), run_time=0.7)
        self.bring_to_front(tris, frame_sq)
        self.play(Flash(c_sq.get_center(), color=C_COL, line_length=0.6, num_lines=14, flash_radius=1.6),
                  run_time=0.6)
        self.at(self.bar(6))

        # ---- bar 6-7: the drop — rearrange, beat by beat -------------------------
        self.play(FadeOut(c_sq), FadeOut(c_lab), self.caption(cap3, cap4 := ar("حرّك المثلثات نفسها…", 1.0, weight=BOLD)),
                  run_time=0.3)
        order = [3, 2, 0]  # triangle 1 already sits where it belongs
        moves = self.beats_in(self.renderer.time, self.bar(7) + 1.0)
        for k, b in zip(order, moves[::2]):  # every other beat: 3 moves
            self.at(b)
            self.play(Transform(tris[k], Polygon(*ARR2[k], color=INK, stroke_width=4, fill_color=TRI,
                                                fill_opacity=0.9)), run_time=0.45, rate_func=smooth)
        self.at(self.bar(8))

        # ---- bar 8-9: a² + b² ----------------------------------------------------
        a_sq = Square(A, stroke_width=0, fill_color=A_COL, fill_opacity=0.9).move_to(P(A / 2, A / 2))
        b_sq = Square(B, stroke_width=0, fill_color=B_COL, fill_opacity=0.9).move_to(P(A + B / 2, A + B / 2))
        a_lab, b_lab = latin("a²", 1.2, BG).move_to(a_sq), latin("b²", 1.7, BG).move_to(b_sq)
        self.play(self.caption(cap4, cap5 := ar("الفراغ الآن = a² + b²", 1.0, weight=BOLD)), run_time=0.4)
        self.play(FadeIn(a_sq), Write(a_lab), run_time=0.5)
        self.bring_to_front(tris, frame_sq)
        self.at(self.bar(9))
        self.play(FadeIn(b_sq), Write(b_lab), run_time=0.5)
        self.bring_to_front(tris, frame_sq)
        self.play(Indicate(VGroup(a_lab, b_lab), scale_factor=1.35, color=BG), run_time=0.6)  # pulse labels, keep them on top
        self.at(self.bar(10))

        # ---- bar 10-11: conclusion ------------------------------------------------
        same = VGroup(ar("نفس المربع ونفس المثلثات", 0.85, weight=BOLD),
                      ar("إذن الفراغ متساوٍ", 0.85, C_COL, weight=BOLD)).arrange(DOWN, buff=0.35)
        self.play(self.caption(cap5, same), run_time=0.4)
        fig = VGroup(frame_sq, tris, a_sq, b_sq, a_lab, b_lab)
        self.play(fig.animate.scale(0.55).shift(UP * 1.2), run_time=0.8)
        final = latin("c² = a² + b²", 1.7, INK).move_to(DOWN * 4.6)
        box = SurroundingRectangle(final, color=C_COL, buff=0.35, corner_radius=0.15, stroke_width=6)
        self.at(self.bar(11))
        self.play(Write(final), run_time=0.7)
        self.play(Create(box), run_time=0.5)
        self.at(self.bar(12) if len(BARS) > 12 else self.bar(11) + 2.0)
        self.play(FadeOut(Group(*self.mobjects)), run_time=1.5)
