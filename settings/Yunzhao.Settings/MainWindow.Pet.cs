using System.Text.Json;
using System.Text.Json.Nodes;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;

namespace Yunzhao.Settings;

/// <summary>
/// Settings page for the desktop pet.
///
/// The pet runs as its own process. This page reads the values it publishes in
/// pet-ui-state.json and writes changes back to pet-ui.json, which the pet
/// merges into its own preferences. Nothing here touches settings.json, so the
/// pet stays independent of the core's settings protocol.
/// </summary>
public sealed partial class MainWindow
{
    private bool _settingPetUi;
    private JsonDocument? _petDoc;
    private readonly Dictionary<string, JsonNode> _petEdits = new();

    private void LoadPetUi()
    {
        var file = CalendarUiPath("pet-ui-state.json");
        _petEdits.Clear();
        _petDoc?.Dispose();
        _petDoc = null;
        if (File.Exists(file))
        {
            try { _petDoc = JsonDocument.Parse(File.ReadAllText(file)); }
            catch { _petDoc = null; }
        }
        BuildPetPage();
    }

    private void SendPetValue(string key, object value)
    {
        if (_loading || _settingPetUi) return;
        JsonNode? written = value switch
        {
            bool flag => JsonValue.Create(flag),
            int number => JsonValue.Create(number),
            double number => JsonValue.Create(number),
            string text => JsonValue.Create(text),
            _ => JsonValue.Create(value.ToString())
        };
        var file = CalendarUiPath("pet-ui.json");
        Directory.CreateDirectory(Path.GetDirectoryName(file)!);
        if (written != null) _petEdits[key] = written.DeepClone();
        // Merge into the existing file so a partial host edit does not wipe breed,
        // layout, position, or other keys the pet (or a previous session) already saved.
        var node = new JsonObject();
        if (File.Exists(file))
        {
            try
            {
                if (JsonNode.Parse(File.ReadAllText(file)) is JsonObject existing)
                    node = existing;
            }
            catch { /* start fresh below */ }
        }
        var at = DateTimeOffset.UtcNow.ToUnixTimeMilliseconds();
        node["at"] = at;
        foreach (var edit in _petEdits)
            node[edit.Key] = edit.Value.DeepClone();
        File.WriteAllText(file, node.ToJsonString());
        // One-shot commands must not stick and re-fire on the next unrelated edit.
        foreach (var once in new[] { "resetPosition", "quitPet" })
            _petEdits.Remove(once);
    }

    private bool PetBool(string key, bool fallback)
    {
        if (_petEdits.TryGetValue(key, out var edited) && edited is JsonValue editedBool && editedBool.TryGetValue<bool>(out var flag))
            return flag;
        if (_petDoc != null && _petDoc.RootElement.TryGetProperty(key, out var value) &&
            (value.ValueKind == JsonValueKind.True || value.ValueKind == JsonValueKind.False))
            return value.GetBoolean();
        return fallback;
    }

    private double PetNumber(string key, double fallback)
    {
        if (_petEdits.TryGetValue(key, out var edited) && edited is JsonValue editedNumber && editedNumber.TryGetValue<double>(out var editedDouble))
            return editedDouble;
        if (_petDoc != null && _petDoc.RootElement.TryGetProperty(key, out var value) && value.TryGetDouble(out var number))
            return number;
        return fallback;
    }

    private string PetText(string key, string fallback)
    {
        if (_petEdits.TryGetValue(key, out var edited) && edited is JsonValue editedText && editedText.TryGetValue<string>(out var text) && text != null)
            return text;
        if (_petDoc != null && _petDoc.RootElement.TryGetProperty(key, out var value) && value.ValueKind == JsonValueKind.String)
            return value.GetString() ?? fallback;
        return fallback;
    }

    private void BuildPetPage()
    {
        if (PetPage == null) return;
        _settingPetUi = true;
        PetPage.Children.Clear();

        AddPetSection("外观");
        AddPetChoice("猫咪品种", "breed", "black",
            ("黑猫", "black"), ("暹罗猫", "siamese"), ("黄粽子", "huangzongzi"));
        AddPetSlider("桌宠大小", "scale", 0.4, 1.4, 0.05, "x", 1.0, false);
        AddPetToggle("换班动画", "handoverAnimation", true);
        AddPetNote("换品种时播放两只猫交接的动画。");
        AddPetToggle("对峙配音", "duelVoice", true);
        AddPetNote("交接动画中两只猫对峙时播放猫叫声。");
        AddPetToggle("减少动态效果", "reducedMotion", false);
        AddPetNote("减轻身体晃动和回弹，保留敲击反馈。");

        AddPetSection("键盘反馈");
        AddPetToggle("按键音效", "keyboardSound", false);
        AddPetChoice("键盘音色", "keyboardTone", "mx-blue",
            ("麻将音", "mahjong"), ("段落轴", "mx-clear"), ("青轴", "mx-blue"), ("清脆", "crisp"), ("罗技 G502", "g502"));
        AddPetSlider("键盘音量", "keyboardVolume", 0, 100, 1, "%", 100, true);
        AddPetToggle("显示按键气泡", "showKeyBubbles", true);
        AddPetNote("键盘上方浮现按下的键位。");
        AddPetToggle("显示键帽刻字", "showKeyLabels", true);

        AddPetSection("鼠标反馈");
        AddPetToggle("鼠标音效", "mouseSound", false);
        AddPetChoice("鼠标音色", "mouseTone", "crisp",
            ("麻将音", "mahjong"), ("段落轴", "mx-clear"), ("青轴", "mx-blue"), ("清脆", "crisp"), ("罗技 G502", "g502"));
        AddPetSlider("鼠标音量", "mouseVolume", 0, 100, 1, "%", 100, true);

        AddPetSection("桌面行为");
        AddPetToggle("隐私模式", "privacyMode", false);
        AddPetNote("打字时只显示双爪轻拍，隐藏键名与具体键位。");
        AddPetToggle("鼠标穿透", "clickThrough", false);
        AddPetNote("点击穿过桌宠落到下面的窗口。");
        AddPetToggle("总是置顶", "alwaysOnTop", true);
        AddPetNote("关闭后桌宠不再压在其他窗口上面。");
        AddPetToggle("全屏时隐藏", "hideInFullscreen", true);
        AddPetNote("前台进入无边框/全屏游戏时自动收起桌宠。");
        AddPetToggle("暂停", "paused", false);
        AddPetNote("暂停后不再跟随键盘鼠标。");

        AddPetSection("语言");
        AddPetChoice("界面语言", "language", "zh",
            ("跟随系统", "auto"), ("中文", "zh"), ("英文", "en"));

        AddPetSection("位置");
        AddPetNote("直接拖动桌宠可以移动它，位置会被记住，下次启动自动恢复。眼神会以桌宠为中心跟随鼠标。");
        AddPetAction("回到默认位置", "复位", () => SendPetValue("resetPosition", true));

        AddPetSection("关于");
        AddPetNote("请在本页调整桌宠；托盘或右键里的「设置」会回到这里，不再另开一份重复面板。");
        AddPetAction("退出桌宠", "退出", () => SendPetValue("quitPet", true));

        _settingPetUi = false;
    }

    private void AddPetSection(string title) =>
        PetPage.Children.Add(new TextBlock { Text = title, Style = (Style)Application.Current.Resources["SectionStyle"] });

    private void AddPetNote(string text) =>
        PetPage.Children.Add(new TextBlock { Text = text, Style = (Style)Application.Current.Resources["RowNoteStyle"], TextWrapping = TextWrapping.Wrap });

    private void AddPetToggle(string title, string key, bool fallback)
    {
        var tile = new ToggleTile { Title = title, SwitchName = title, Flat = true, IsOn = PetBool(key, fallback) };
        tile.Toggled += (_, _) => SendPetValue(key, tile.IsOn);
        PetPage.Children.Add(tile);
    }

    private void AddPetSlider(string title, string key, double min, double max, double step, string unit, double fallback, bool integer)
    {
        var tile = new SliderTile { Flat = true };
        tile.Configure(title, min, max, step, unit);
        tile.SetValue(PetNumber(key, fallback));
        tile.UserValueChanged += value => SendPetValue(key, integer ? (int)Math.Round(value) : Math.Round(value, step < 0.1 ? 2 : 1));
        PetPage.Children.Add(tile);
    }

    private void AddPetChoice(string title, string key, string fallback, params (string label, string value)[] options)
    {
        var row = new StackPanel { Style = (Style)Application.Current.Resources["FlatRowStyle"] };
        row.Children.Add(new TextBlock { Text = title, Style = (Style)Application.Current.Resources["RowTitleStyle"] });
        var track = new SegmentTrack();
        var current = PetText(key, fallback);
        foreach (var option in options)
        {
            var button = new RadioButton
            {
                Content = option.label,
                Tag = option.value,
                GroupName = "pet-" + key,
                Style = (Style)Application.Current.Resources["SegmentStyle"],
                IsChecked = option.value == current
            };
            button.Checked += (_, _) =>
            {
                if (button.IsChecked == true && button.Tag is string picked) SendPetValue(key, picked);
            };
            track.Children.Add(button);
        }
        row.Children.Add(track);
        PetPage.Children.Add(row);
    }

    private void AddPetAction(string title, string label, Action act)
    {
        var row = new StackPanel { Style = (Style)Application.Current.Resources["FlatRowStyle"] };
        row.Children.Add(new TextBlock { Text = title, Style = (Style)Application.Current.Resources["RowTitleStyle"] });
        var button = new Button { Content = label };
        button.Click += (_, _) => act();
        row.Children.Add(button);
        PetPage.Children.Add(row);
    }
}
