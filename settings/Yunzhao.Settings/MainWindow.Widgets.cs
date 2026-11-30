using System.Numerics;
using System.Runtime.InteropServices;
using Microsoft.UI;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Automation;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Windowing;
using Microsoft.UI.Xaml.Input;
using Microsoft.UI.Xaml.Media;
using System.Runtime.InteropServices.WindowsRuntime;
using Microsoft.UI.Xaml.Media.Imaging;
using Microsoft.UI.Xaml.Shapes;
using Windows.UI;

namespace Yunzhao.Settings;

// The widget gallery (D43): every widget the core can show, as a small
// picture of it on a piece of glass over the specimen photo; a click puts one on the desktop.
public sealed partial class MainWindow
{
    private sealed record WidgetChoice(string Kind, string Size, string Name, string Note, string Category);

    // The gallery's groups, in order; a segmented control above shows all of them or one.
    private static readonly string[] WidgetCategoryNames = { "时钟", "天气", "效率", "系统" };
    private static readonly WidgetChoice CalendarChoice = new("calendar", "medium", "日历", "和桌面上同一套月历", "日历");

    private static readonly WidgetChoice[] WidgetChoices =
    {
        new("clock", "small", "时钟", "本地时间的表盘", "时钟"),
        new("clock", "medium", "世界时钟", "四座城市的表盘", "时钟"),
        new("digital", "small", "数字时钟", "时间、星期与日期", "时钟"),
        new("digital", "medium", "数字时钟", "再加三座城市", "时钟"),
        new("weather", "small", "天气", "气温与天气", "天气"),
        new("weather", "medium", "天气", "再加逐小时预报", "天气"),
        new("weather", "large", "天气", "再加五天预报", "天气"),
        new("marks", "medium", "纪念日", "纪念日和倒数日", "效率"),
        new("focus", "medium", "番茄钟", "开始后全屏，结束自动回来", "效率"),
        new("habits", "medium", "习惯打卡", "点圆圈打卡，连续天数会记下", "效率"),
        new("battery", "small", "电池", "电量圆环", "系统"),
        new("system", "small", "系统监视", "CPU、内存与磁盘", "系统"),
        new("system", "medium", "系统监视", "三个圆环", "系统"),
        new("bluetooth", "small", "蓝牙设备", "四个设备的电量", "系统"),
        new("bluetooth", "medium", "蓝牙设备", "名称与电量", "系统"),
    };

    private readonly Dictionary<string, FrameworkElement> _widgetSections = new();

    // Each group under its name; the control above narrows the gallery to one group.
    private void BuildWidgetGallery()
    {
        foreach (string category in WidgetCategoryNames)
        {
            var grid = new ResponsiveGrid { MinCellWidth = 180, Gap = 12 };
            foreach (var choice in WidgetChoices.Where(c => c.Category == category))
                grid.Children.Add(GalleryCard(choice));
            var section = new StackPanel { Spacing = 8 };
            section.Children.Add(new TextBlock { Text = category, Style = (Style)Application.Current.Resources["RowTitleStyle"], Margin = new Thickness(4, 0, 0, 0) });
            section.Children.Add(grid);
            _widgetSections[category] = section;
            WidgetGallery.Children.Add(section);
        }
        // The floating card has to be created once while this window is open,
        // otherwise the first drag only moves the pointer and the card stays blank.
        WarmDragGhost();
    }

    private void BuildCalendarGallery()
    {
        CalendarGallery.Children.Clear();
        CalendarGallery.Children.Add(GalleryCard(CalendarChoice));
        WarmDragGhost();
    }

    private void OnWidgetCategoryChecked(object sender, RoutedEventArgs e)
    {
        if (sender is not RadioButton { Tag: string category }) return;
        foreach (var (name, section) in _widgetSections)
            section.Visibility = category == "全部" || category == name ? Visibility.Visible : Visibility.Collapsed;
    }

    // The gallery only adds while the widgets are on.
    private void UpdateGallery()
    {
        WidgetGallery.Opacity = WidgetsSwitch.IsOn ? 1 : 0.45;
        WidgetGallery.IsHitTestVisible = WidgetsSwitch.IsOn;
        CalendarGallery.Opacity = WidgetsSwitch.IsOn ? 1 : 0.45;
        CalendarGallery.IsHitTestVisible = WidgetsSwitch.IsOn;
        if (!WidgetsSwitch.IsOn)
        {
            WidgetHint.Text = "先打开“桌面组件”。";
            CalendarHint.Text = "先打开“桌面组件”。";
        }
        else
        {
            if (WidgetHint.Text == "先打开“桌面组件”。") WidgetHint.Text = "按住拖到桌面上。桌面上已经有的不会再放一个";
            if (CalendarHint.Text == "先打开“桌面组件”。") CalendarHint.Text = "按住拖到桌面上。桌面上已经有的不会再放一个";
        }
    }

    // A gallery card: the widget on a piece of the bar's glass over the picture, rendered like the hero.
    private sealed record GalleryPreview(WidgetChoice Choice, Border Stage, Viewbox Face, Canvas Viewport)
    {
        public bool? DarkInk;
        public long Stamp;
        public string? Material;
    }

    private readonly List<GalleryPreview> _galleryStages = new();
    private BarSettings? _galleryMaterial;
    private int _galleryGen = -1;

    private FrameworkElement GalleryCard(WidgetChoice c)
    {
        var stage = new Border { Height = 118, CornerRadius = new CornerRadius(14), Background = PhotoBrush() };
        var face = new Viewbox { Stretch = Stretch.Fill };
        // The bitmap and the face share the last completed viewport. While a
        // resize render is pending, XAML stretches both by the same amount.
        var holder = new Canvas { Width = 1, Height = 1, IsHitTestVisible = false, Children = { face } };
        stage.Child = new Viewbox { Stretch = Stretch.Fill, Child = holder };
        var preview = new GalleryPreview(c, stage, face, holder);
        _galleryStages.Add(preview);
        stage.SizeChanged += (_, _) => RenderGalleryCard(preview);
        var name = new TextBlock
        {
            Text = c.Kind == "calendar" ? c.Name : c.Name + " · " + (c.Size switch { "small" => "小", "medium" => "中", _ => "大" }),
            Style = (Style)Application.Current.Resources["RowTitleStyle"], Margin = new Thickness(4, 0, 4, 2),
            TextTrimming = TextTrimming.CharacterEllipsis,
        };
        var body = new StackPanel { Spacing = 10, Children = { stage, name } };
        var button = new Button
        {
            Content = body, Padding = new Thickness(10), CornerRadius = new CornerRadius(24), HorizontalAlignment = HorizontalAlignment.Stretch,
            HorizontalContentAlignment = HorizontalAlignment.Stretch, Background = Tokens.Brush("CardBrush"),
            BorderBrush = Tokens.Brush("CardStrokeBrush"), BorderThickness = new Thickness(1),
        };
        // Pointer over: the card rises a little.
        button.TranslationTransition = new Vector3Transition { Duration = TimeSpan.FromMilliseconds(180) };
        button.PointerEntered += (_, _) => button.Translation = new Vector3(0, -2, 0);
        button.PointerExited += (_, _) => button.Translation = Vector3.Zero;
        AutomationProperties.SetName(button, "拖到桌面以添加 " + c.Name + (c.Size == "small" ? "（小）" : c.Size == "medium" ? "（中）" : "（大）"));
        ToolTipService.SetToolTip(button, "按住拖到桌面。" + c.Note);
        Windows.Foundation.Point? dragStart = null;
        var dragging = false;
        button.AddHandler(UIElement.PointerPressedEvent, new PointerEventHandler((sender, e) =>
        {
            dragStart = e.GetCurrentPoint(button).Position;
            dragging = false;
            button.CapturePointer(e.Pointer);
        }), true);
        button.AddHandler(UIElement.PointerMovedEvent, new PointerEventHandler((sender, e) =>
        {
            if (dragStart is not { } origin) return;
            var point = e.GetCurrentPoint(button).Position;
            if (!dragging && Math.Abs(point.X - origin.X) + Math.Abs(point.Y - origin.Y) > 8)
            {
                dragging = true;
                button.Opacity = 0.4;
                button.Translation = new Vector3(0, -8, 32);
            }
            if (dragging) MoveDragGhost(c.Name);
        }), true);
        button.AddHandler(UIElement.PointerReleasedEvent, new PointerEventHandler(async (sender, e) =>
        {
            button.ReleasePointerCaptures();
            var moved = dragging;
            var outside = moved && PointerIsOutsideWindow();
            dragStart = null;
            dragging = false;
            button.Opacity = 1;
            button.Translation = Vector3.Zero;
            HideDragGhost();
            if (!outside) return;
            await DropWidgetOnDesktop(c);
        }), true);
        return button;
    }

    [StructLayout(LayoutKind.Sequential)]
    private struct ScreenPoint { public int X; public int Y; }

    [DllImport("user32.dll")]
    private static extern bool GetCursorPos(out ScreenPoint point);

    private Window? _dragGhost;
    private TextBlock? _dragGhostTitle;

    private Window EnsureDragGhost()
    {
        if (_dragGhost != null) return _dragGhost;
        var window = new Window();
        var presenter = OverlappedPresenter.Create();
        presenter.SetBorderAndTitleBar(false, false);
        presenter.IsAlwaysOnTop = true;
        presenter.IsResizable = false;
        presenter.IsMinimizable = false;
        presenter.IsMaximizable = false;
        window.AppWindow.SetPresenter(presenter);
        window.AppWindow.IsShownInSwitchers = false;
        _dragGhostTitle = new TextBlock
        {
            FontSize = 16,
            FontWeight = Microsoft.UI.Text.FontWeights.SemiBold,
            Foreground = new SolidColorBrush(Color.FromArgb(255, 245, 245, 247)),
            Text = "组件",
        };
        window.Content = new Border
        {
            Background = new SolidColorBrush(Color.FromArgb(255, 44, 44, 46)),
            BorderBrush = new SolidColorBrush(Color.FromArgb(80, 255, 255, 255)),
            BorderThickness = new Thickness(1),
            CornerRadius = new CornerRadius(22),
            Padding = new Thickness(18, 14, 18, 14),
            Child = _dragGhostTitle,
        };
        window.AppWindow.Resize(new Windows.Graphics.SizeInt32(220, 64));
        _dragGhost = window;
        return window;
    }

    // Shown once, off the desktop, so the card actually has pixels before a drag starts.
    private void WarmDragGhost()
    {
        var window = EnsureDragGhost();
        window.AppWindow.Move(new Windows.Graphics.PointInt32(-4000, -4000));
        window.Activate();
        window.AppWindow.Hide();
        Activate();
    }

    private void MoveDragGhost(string name)
    {
        var window = EnsureDragGhost();
        _dragGhostTitle!.Text = name;
        if (!GetCursorPos(out var point)) return;
        window.AppWindow.Move(new Windows.Graphics.PointInt32(point.X + 16, point.Y + 18));
        if (!window.AppWindow.IsVisible) window.AppWindow.Show();
    }

    private void HideDragGhost()
    {
        if (_dragGhost?.AppWindow.IsVisible == true) _dragGhost.AppWindow.Hide();
    }

    private bool PointerIsOutsideWindow()
    {
        if (!GetCursorPos(out var point)) return false;
        var origin = AppWindow.Position;
        var size = AppWindow.Size;
        return point.X < origin.X || point.Y < origin.Y || point.X >= origin.X + size.Width || point.Y >= origin.Y + size.Height;
    }

    private async Task DropWidgetOnDesktop(WidgetChoice c)
    {
        var error = await _client.AddWidgetAsync(c.Kind, c.Size);
        if (error == "exists")
        {
            if (c.Kind == "calendar") CalendarHint.Text = $"桌面上已经有“{c.Name}”。";
            else WidgetHint.Text = $"桌面上已经有“{c.Name}”。";
            var dialog = new ContentDialog
            {
                Title = "桌面已有",
                Content = $"桌面上已经有“{c.Name}”，没有再放一个。",
                CloseButtonText = "知道了",
                XamlRoot = Content.XamlRoot,
            };
            await dialog.ShowAsync();
            return;
        }
        var hint = error == null ? $"已把“{c.Name}”放到桌面上。"
            : error == "removed" ? $"已把“{c.Name}”从桌面移除。"
            : error.Contains("turned off") ? "桌面组件已关闭：先打开「桌面组件」。"
            : error.Contains("room") ? "桌面上没有空位了：先移除或缩小一个组件。" : "没有添加：" + error;
        if (c.Kind == "calendar") CalendarHint.Text = hint;
        else WidgetHint.Text = hint;
    }

    // The gallery again when the picture or the material changed since it was drawn.
    private void RefreshGallery()
    {
        if (_galleryMaterial != null && _galleryMaterial.SameMaterial(_current) && _galleryMaterial.WidgetMaterial == _current.WidgetMaterial && _galleryGen == Photo.Generation) return;
        foreach (var preview in _galleryStages) RenderGalleryCard(preview);
    }

    private void RenderGalleryCard(GalleryPreview preview)
    {
        var (c, stage, face, viewport) = preview;
        double sw = stage.ActualWidth, sh = stage.ActualHeight;
        if (sw < 8 || sh < 8) return;
        _galleryMaterial = _current.Clone();
        _galleryGen = Photo.Generation;
        // The widget fitted into the card, 14 DIP of air around.
        var (w, h) = WidgetFaces.Size(c.Size);
        double k = Math.Min((sw - 28) / w, (sh - 28) / h);
        var tile = new GlassTile((sw - w * k) / 2, (sh - h * k) / 2, w * k, h * k, 22 * k);
        PostTiles(stage, sw, sh, k, new[] { tile }, null, frame =>
        {
            frame.Apply(stage);
            viewport.Width = sw;
            viewport.Height = sh;
            bool dark = frame.Lumas[0] > 0.5f;
            long stamp = WidgetFaces.Stamp(c.Kind);
            string material = _current.WidgetMaterial;
            if (preview.DarkInk != dark || preview.Stamp != stamp || preview.Material != material)
            {
                face.Child = WidgetFaces.Face(c.Kind, c.Size, dark, PhotoBrush(), material);
                ContinuousCorners.Install(face);
                preview.DarkInk = dark;
                preview.Stamp = stamp;
                preview.Material = material;
            }
            face.Width = tile.W;
            face.Height = tile.H;
            Canvas.SetLeft(face, tile.X);
            Canvas.SetTop(face, tile.Y);
        });
    }

    // ---- The widgets' glass on the CPU: the picture, the tiles of glass, their mean brightness ----

    // One drain for all tile previews, with at most two tiles rendering at once. Pending requests
    // replace only the same target; equal viewports share a backdrop. No full-size map or obsolete
    // photo is kept alive after the batch.
    private sealed record TileJob(object Target, int Id, double W, double H, double K, double Rs,
                                  IReadOnlyList<GlassTile> Tiles, GlassTile? Bar, BarSettings Material,
                                  Lazy<Photo> Photo, Action<TileFrame> Done, bool Overlays, bool Scaled);
    private readonly object _tileLock = new();
    private readonly Dictionary<object, TileJob> _pendingTiles = new();
    private bool _tilesBusy, _tilesStopped;
    private readonly Dictionary<object, int> _tileRequests = new();

    // A rendered stage: its pixels (BGRA), and each tile's brightness.
    private sealed record TileFrame(byte[] Px, int PW, int PH, double Rs, float[] Lumas, GlassOverlay[]? Overlays = null)
    {
        public WriteableBitmap Overlay(int index)
        {
            var image = Overlays![index];
            var bmp = new WriteableBitmap(image.Width, image.Height);
            using (var stream = bmp.PixelBuffer.AsStream()) stream.Write(image.Pixels);
            bmp.Invalidate();
            return bmp;
        }
        public void Apply(Border stage)
        {
            var brush = ContinuousCorners.Original(stage) as ImageBrush;
            var bmp = brush?.ImageSource as WriteableBitmap;
            if (bmp == null || bmp.PixelWidth != PW || bmp.PixelHeight != PH)
            {
                bmp = new WriteableBitmap(PW, PH);
                stage.Background = new ImageBrush { ImageSource = bmp, Stretch = Stretch.Fill };
            }
            using (var stream = bmp.PixelBuffer.AsStream()) stream.Write(Px, 0, Px.Length);
            bmp.Invalidate();
        }

        // The pixels under one tile, for a card that moves with its own piece of glass.
        public WriteableBitmap Crop(GlassTile t)
        {
            int x0 = Math.Clamp((int)Math.Round(t.X * Rs), 0, PW - 1), y0 = Math.Clamp((int)Math.Round(t.Y * Rs), 0, PH - 1);
            int w = Math.Clamp((int)Math.Round(t.W * Rs), 1, PW - x0), h = Math.Clamp((int)Math.Round(t.H * Rs), 1, PH - y0);
            var bmp = new WriteableBitmap(w, h);
            using (var stream = bmp.PixelBuffer.AsStream())
                for (int y = 0; y < h; y++) stream.Write(Px, ((y0 + y) * PW + x0) * 4, w * 4);
            bmp.Invalidate();
            return bmp;
        }
    }

    private void PostTiles(object target, double w, double h, double k, IReadOnlyList<GlassTile> tiles, GlassTile? bar,
                           Action<TileFrame> done, bool overlays = false, bool scaled = false)
    {
        double rs = Math.Clamp(Content.XamlRoot?.RasterizationScale ?? 1, 1, 2);
        int mine = _tileRequests[target] = (_tileRequests.TryGetValue(target, out int n) ? n : 0) + 1;
        lock (_tileLock)
        {
            if (_tilesStopped) return;
            _pendingTiles[target] = new TileJob(target, mine, w, h, k, rs, tiles, bar, _current.Clone(), Photo.Capture(), done, overlays, scaled);
            if (_tilesBusy) return;
            _tilesBusy = true;
        }
        Task.Run(RenderTiles);
    }

    private void StopTiles()
    {
        lock (_tileLock) { _tilesStopped = true; _pendingTiles.Clear(); }
    }

    private void RenderTiles()
    {
        Backdrop? bg = null;
        (double W, double H, double Rs, Lazy<Photo> Photo)? backdrop = null;
        while (true)
        {
            TileJob[] jobs;
            lock (_tileLock)
            {
                if (_pendingTiles.Count == 0) { _tilesBusy = false; return; }
                jobs = _pendingTiles.Values.ToArray();
                _pendingTiles.Clear();
            }
            foreach (var group in jobs.GroupBy(j => (j.W, j.H, j.Rs, j.Photo)))
            {
                var key = group.Key;
                int pw = (int)Math.Round(key.W * key.Rs), ph = (int)Math.Round(key.H * key.Rs);
                try
                {
                    if (bg == null || backdrop != key)
                    {
                        bg = Backdrop.Create(pw, ph, key.W, key.H, 0, 0, key.Rs, key.Photo.Value);
                        backdrop = key;
                    }
                    Parallel.ForEach(group, new ParallelOptions { MaxDegreeOfParallelism = 2 }, job =>
                    {
                        lock (_tileLock)
                            if (_tilesStopped || _pendingTiles.ContainsKey(job.Target)) return;
                        TileFrame frame;
                        if (job.Overlays)
                        {
                            // Scaled: the widget map, whose picture comes along (its cards move over it).
                            var cards = GlassRenderer.CardOverlays(bg, job.Material, job.Rs, job.Tiles, job.Scaled ? job.K : 0);
                            frame = new TileFrame(job.Scaled ? bg.Base : Array.Empty<byte>(), pw, ph, job.Rs, cards.Select(c => c.Luma).ToArray(), cards);
                        }
                        else
                        {
                            var px = new byte[bg.Base.Length];
                            var lumas = GlassRenderer.DrawTiles(bg, px, job.Material, job.K, job.Rs, job.Tiles, job.Bar);
                            frame = new TileFrame(px, pw, ph, job.Rs, lumas);
                        }
                        DispatcherQueue.TryEnqueue(() =>
                        {
                            if (!_tilesStopped && _tileRequests[job.Target] == job.Id) job.Done(frame);
                        });
                    });
                }
                catch (Exception e)
                {
                    System.Diagnostics.Debug.WriteLine("tile preview render failed: " + e);
                }
            }
        }
    }
}
