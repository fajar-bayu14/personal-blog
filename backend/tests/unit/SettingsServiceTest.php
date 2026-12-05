<?php

use App\Libraries\SettingsService;
use CodeIgniter\Test\CIUnitTestCase;
use CodeIgniter\Test\DatabaseTestTrait;

/**
 * @internal
 */
final class SettingsServiceTest extends CIUnitTestCase
{
    use DatabaseTestTrait;

    protected $migrate     = true;
    protected $migrateOnce = false;
    protected $refresh     = true;
    protected $namespace   = 'App';

    public function testDefaultsWhenTableIsEmpty(): void
    {
        $settings = (new SettingsService($this->db))->publicSettings();

        $this->assertSame(SettingsService::DEFAULTS, $settings);
    }

    public function testUpdatePersistsAllowedKeysAndIgnoresUnknown(): void
    {
        $service = new SettingsService($this->db);

        $settings = $service->update([
            'site_name' => 'My AI Blog',
            'author_bio' => 'Writing about AI.',
            'author_email' => 'hello@example.com',
            'author_contact' => 'https://t.me/example',
            'unknown_key' => 'ignored',
        ]);

        $this->assertSame('My AI Blog', $settings['site_name']);
        $this->assertSame('Writing about AI.', $settings['author_bio']);
        $this->assertSame('hello@example.com', $settings['author_email']);
        $this->assertSame('https://t.me/example', $settings['author_contact']);
        $this->assertArrayNotHasKey('unknown_key', $settings);
        $this->assertSame(4, $this->db->table('settings')->countAllResults());
    }

    public function testEmptyValueRevertsToDefault(): void
    {
        $service = new SettingsService($this->db);
        $service->update(['site_name' => 'Changed']);

        $settings = $service->update(['site_name' => '']);

        $this->assertSame(SettingsService::DEFAULTS['site_name'], $settings['site_name']);
    }
}
