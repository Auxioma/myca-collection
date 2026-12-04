<?php

declare(strict_types=1);

namespace Myca\Content\Setup\Patch\Data;

use Magento\Cms\Api\GetPageByIdentifierInterface;
use Magento\Cms\Api\PageRepositoryInterface;
use Magento\Framework\App\Filesystem\DirectoryList;
use Magento\Framework\Exception\NoSuchEntityException;
use Magento\Framework\Filesystem;
use Magento\Framework\Filesystem\Driver\File;
use Magento\Framework\Setup\Patch\DataPatchInterface;
use Magento\Store\Model\Store;

/**
 * Bannière de l'accueil en carrousel : la rangée « bannière » existante (myca-pb-hero) est dupliquée en deux
 * diapositives supplémentaires (ligne Signature, passeport du vêtement). Chaque diapositive reste une rangée Page
 * Builder modifiable ; le thème regroupe les rangées myca-pb-hero consécutives en carrousel.
 * Les identifiants data-pb-style sont renouvelés et leurs règles de style copiées : l'éditeur exige qu'à chaque
 * règle corresponde un élément.
 */
class AddHeroSlides implements DataPatchInterface
{
    private const MEDIA_FILE = 'accueil-signature-portrait.webp';

    /** Textes de chaque nouvelle diapositive (le titre est un h2 : un seul h1 par page). */
    private const SLIDES = [
        [
            'overline' => 'Ligne MYCA Signature',
            'title' => 'Les iconiques MYCA, <em>réédités pour durer</em>',
            'text' => 'Nos modèles phares, sélectionnés et réédités dans la ligne MYCA Signature : coupe ajustée, finitions brodées.',
            'primary' => ['Découvrir MYCA Signature', 'myca-signature.html'],
            'secondary' => ['Toutes les collections', 'collections.html'],
            'image' => 'wysiwyg/myca/accueil-signature-portrait.webp',
            'alt' => 'Polo blanc MYCA brodé de la couronne',
        ],
        [
            'overline' => 'Passeport du vêtement',
            'title' => 'Chaque pièce MYCA, <em>authentique et traçable</em>',
            'text' => 'Scannez le QR code de l’étiquette : modèle, lot de fabrication et certificat d’authenticité, en quelques secondes.',
            'primary' => ['Découvrir le passeport', 'passeport-du-vetement'],
            'secondary' => ['Nos engagements', 'nos-engagements'],
            'image' => 'wysiwyg/myca/accueil-histoire.webp',
            'alt' => 'Polo MYCA de la collection España porté',
        ],
    ];

    public function __construct(
        private readonly GetPageByIdentifierInterface $getPageByIdentifier,
        private readonly PageRepositoryInterface $pageRepository,
        private readonly Filesystem $filesystem,
        private readonly File $file
    ) {
    }

    public function apply(): self
    {
        try {
            $page = $this->getPageByIdentifier->execute('home', Store::DEFAULT_STORE_ID);
        } catch (NoSuchEntityException) {
            return $this;
        }
        $content = (string) $page->getContent();
        if (substr_count($content, 'class="myca-pb-hero"') !== 1) {
            return $this;
        }
        $this->copyMedia();

        $rows = preg_split('/(?=<div data-content-type="row")/', $content) ?: [$content];
        foreach ($rows as $index => $row) {
            if (!str_contains($row, 'class="myca-pb-hero"')) {
                continue;
            }
            $slides = '';
            foreach (self::SLIDES as $number => $slide) {
                [$clone, $idMap] = $this->renewStyleIds($row, $number + 1);
                $slides .= $this->fill($clone, $slide);
                $content = $this->copyStyles(implode('', $rows), $idMap);
                $rows = preg_split('/(?=<div data-content-type="row")/', $content) ?: [$content];
            }
            $rows[$index] .= $slides;
            break;
        }
        $page->setContent(implode('', $rows));
        $this->pageRepository->save($page);

        return $this;
    }

    private function copyMedia(): void
    {
        $media = $this->filesystem->getDirectoryWrite(DirectoryList::MEDIA);
        $media->writeFile(
            'wysiwyg/myca/' . self::MEDIA_FILE,
            $this->file->fileGetContents(__DIR__ . '/../../content/media/' . self::MEDIA_FILE)
        );
    }

    /**
     * @return array{0: string, 1: array<string, string>} rangée aux identifiants renouvelés, ancien => nouveau
     */
    private function renewStyleIds(string $row, int $slide): array
    {
        preg_match_all('/data-pb-style="([A-Za-z0-9]+)"/', $row, $matches);
        $map = [];
        foreach (array_unique($matches[1]) as $position => $id) {
            $map[$id] = sprintf('MYCAHS%d%02d', $slide, $position);
        }
        $clone = (string) preg_replace_callback(
            '/data-pb-style="([A-Za-z0-9]+)"/',
            static fn (array $m): string => 'data-pb-style="' . $map[$m[1]] . '"',
            $row
        );

        return [$clone, $map];
    }

    /**
     * @param array{overline: string, title: string, text: string, primary: array{0: string, 1: string},
     *     secondary: array{0: string, 1: string}, image: string, alt: string} $slide
     */
    private function fill(string $row, array $slide): string
    {
        $row = (string) preg_replace(
            '#(class="myca-pb-overline"[^>]*><p>).*?(</p>)#s',
            '${1}' . $slide['overline'] . '${2}',
            $row,
            1
        );
        $row = (string) preg_replace(
            '#(class="myca-pb-hero-title"[^>]*>)<h1>.*?</h1>#s',
            '${1}<h2>' . $slide['title'] . '</h2>',
            $row,
            1
        );
        // Texte d'accroche : premier élément texte sans classe après le titre
        $row = (string) preg_replace(
            '#(</h2></div><div data-content-type="text"[^>]*><p>).*?(</p>)#s',
            '${1}' . $slide['text'] . '${2}',
            $row,
            1
        );
        foreach (['primary' => 'pagebuilder-button-primary', 'secondary' => 'pagebuilder-button-secondary'] as $key => $class) {
            [$label, $url] = $slide[$key];
            $row = (string) preg_replace(
                '#(class="' . $class . '" href=")[^"]*("[^>]*>\s*<span data-element="link_text">).*?(</span>)#s',
                '${1}{{store url=\'' . $url . '\'}}${2}' . $label . '${3}',
                $row,
                1
            );
        }
        $row = (string) preg_replace('#\{\{media url=[^}]*accueil-banniere\.webp\}\}#', '{{media url=' . $slide['image'] . '}}', $row);

        return (string) preg_replace('#(<img [^>]*?alt=")[^"]*(")#', '${1}' . $slide['alt'] . '${2}', $row);
    }

    /**
     * Copie, dans chaque bloc <style>, les règles qui visent un ancien identifiant, avec le nouvel identifiant.
     *
     * @param array<string, string> $map
     */
    private function copyStyles(string $content, array $map): string
    {
        return (string) preg_replace_callback(
            '#(<style\b[^>]*>)(.*?)(</style>)#s',
            fn (array $m): string => $m[1] . $m[2] . $this->copiedRules($m[2], $map) . $m[3],
            $content
        );
    }

    /**
     * @param array<string, string> $map
     */
    private function copiedRules(string $css, array $map): string
    {
        $copies = '';
        $length = strlen($css);
        $offset = 0;
        while ($offset < $length && ($open = strpos($css, '{', $offset)) !== false) {
            $prelude = substr($css, $offset, $open - $offset);
            $close = $this->matchingBrace($css, $open);
            $body = substr($css, $open + 1, $close - $open - 1);
            $offset = $close + 1;
            if (str_starts_with(trim($prelude), '@')) {
                $inner = $this->copiedRules($body, $map);
                $copies .= $inner !== '' ? trim($prelude) . '{' . $inner . '}' : '';
                continue;
            }
            $selectors = [];
            foreach (array_map('trim', explode(',', $prelude)) as $selector) {
                if (preg_match('/data-pb-style=([A-Za-z0-9]+)/', $selector, $id) && isset($map[$id[1]])) {
                    $selectors[] = str_replace($id[1], $map[$id[1]], $selector);
                }
            }
            if ($selectors !== []) {
                $copies .= implode(',', $selectors) . '{' . $body . '}';
            }
        }

        return $copies;
    }

    private function matchingBrace(string $css, int $open): int
    {
        $depth = 0;
        $length = strlen($css);
        for ($i = $open; $i < $length; $i++) {
            if ($css[$i] === '{') {
                $depth++;
            } elseif ($css[$i] === '}' && --$depth === 0) {
                return $i;
            }
        }

        return $length - 1;
    }

    public static function getDependencies(): array
    {
        return [ConvertHeroTitleToText::class, PruneHomeOrphanStyles::class];
    }

    public function getAliases(): array
    {
        return [];
    }
}
